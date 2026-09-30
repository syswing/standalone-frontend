import {
  DEFAULT_BAR_COUNT,
  downsampleFrequency,
  smoothBars,
  barsToUint8,
  getOrCreateAnalyser,
  readSpectrum,
  readSpectrumOrNull,
  ensurePlaybackAudioSession,
  getPlaybackAudioSessionType,
  attachVisibilityRecovery,
  installVisibilityRecovery,
} from '../audio'

// MockAudioCtx 与还原用的 afterEach 提到文件顶层：本文件两个 describe
// 都要临时改写 window.AudioContext，共用一个还原钩子避免跨用例污染。
const orig = (window as any).AudioContext

class MockAudioCtx {
  state = 'suspended'
  resume = jest.fn(() => Promise.resolve())
  destination = {}
  createMediaElementSource = jest.fn(() => ({ connect: jest.fn() }))
  createAnalyser = jest.fn(() => ({
    fftSize: 512,
    frequencyBinCount: 512,
    connect: jest.fn(),
    getByteFrequencyData: jest.fn((arr: Uint8Array) => arr.fill(255)),
  }))
}

afterEach(() => {
  if (orig === undefined) delete (window as any).AudioContext
  else (window as any).AudioContext = orig
})

describe('downsampleFrequency', () => {
  test('log 分组把 256 bins 降采样为 4 条，边界正确（bar0=[0,16) 含 255）', () => {
    const data = new Uint8Array(256)
    data.fill(255, 0, 16)
    const bars = downsampleFrequency(data, 4)
    expect(bars[0]).toBeCloseTo(1, 5)
    expect(bars[1]).toBe(0)
    expect(bars[2]).toBe(0)
    expect(bars[3]).toBe(0)
  })

  test('全 255 时所有条 = 1', () => {
    const bars = downsampleFrequency(new Uint8Array(256).fill(255), 4)
    expect(Array.from(bars)).toEqual([1, 1, 1, 1])
  })
})

describe('smoothBars', () => {
  test('上升即时，回落按 decay 衰减', () => {
    const up = smoothBars(new Float32Array([0.5, 0, 0]), new Float32Array(3), 0.9)
    expect(Array.from(up)).toEqual([0.5, 0, 0])

    const down = smoothBars(new Float32Array(3), up, 0.9)
    expect(down[0]).toBeCloseTo(0.45, 5)
  })
})

describe('barsToUint8', () => {
  test('0..1 映射到 0..255 并夹取', () => {
    const out = barsToUint8(new Float32Array([0, 0.5, 1, 2]))
    expect(Array.from(out)).toEqual([0, 128, 255, 255])
  })
})

describe('getOrCreateAnalyser / readSpectrum', () => {
  test('创建 analyser（fftSize 1024）并按元素缓存；同元素二次调用复用', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const audio = document.createElement('audio')
    const a = getOrCreateAnalyser(audio)!
    expect(a.analyser.fftSize).toBe(1024)
    expect(getOrCreateAnalyser(audio)).toBe(a)
  })

  test('readSpectrum 返回归一化条高（长度 = DEFAULT_BAR_COUNT）', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const state = getOrCreateAnalyser(document.createElement('audio'))!
    const bars = readSpectrum(state)
    expect(bars).toHaveLength(DEFAULT_BAR_COUNT)
    expect(bars[0]).toBeCloseTo(1, 5)
  })

  test('无 AudioContext 时返回 null', () => {
    ;(window as any).AudioContext = undefined
    expect(getOrCreateAnalyser(document.createElement('audio'))).toBeNull()
  })

  test('suspended context 在首次 play 时 resume 一次（{ once: true } 不重复触发）', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const audio = document.createElement('audio')
    const state = getOrCreateAnalyser(audio)!
    const resume = (state.ctx as any).resume

    audio.dispatchEvent(new Event('play'))
    expect(resume).toHaveBeenCalledTimes(1)

    audio.dispatchEvent(new Event('play'))
    expect(resume).toHaveBeenCalledTimes(1)
  })

  test('running context 在 play 时不 resume（state 守卫）', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const audio = document.createElement('audio')
    const state = getOrCreateAnalyser(audio)!
    const resume = (state.ctx as any).resume
    ;(state.ctx as any).state = 'running'

    audio.dispatchEvent(new Event('play'))
    expect(resume).not.toHaveBeenCalled()
  })

  test('进入页面时音乐已在播放：下一个用户手势恢复 suspended context（一次性）', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const audio = document.createElement('audio')
    Object.defineProperty(audio, 'paused', { configurable: true, value: false })
    Object.defineProperty(audio, 'currentTime', { configurable: true, value: 5 })

    const state = getOrCreateAnalyser(audio)!
    const resume = (state.ctx as any).resume

    // 尚未发生手势，不恢复
    expect(resume).not.toHaveBeenCalled()

    document.dispatchEvent(new Event('click'))
    expect(resume).toHaveBeenCalledTimes(1)

    // 监听器自移除，第二次手势不再触发
    document.dispatchEvent(new Event('click'))
    expect(resume).toHaveBeenCalledTimes(1)
  })

  test('new Ctor() 抛错时返回 null 而不向上抛', () => {
    ;(window as any).AudioContext = class Throwing {
      constructor() {
        throw new Error('boom')
      }
    }
    expect(getOrCreateAnalyser(document.createElement('audio'))).toBeNull()
  })
})

describe('audioSession（iOS 后台播放声明）', () => {
  const nav = navigator as any

  afterEach(() => {
    delete nav.audioSession
  })

  test('存在 navigator.audioSession 时 ensurePlaybackAudioSession 写入 playback', () => {
    nav.audioSession = { type: 'auto' }
    ensurePlaybackAudioSession()
    expect(nav.audioSession.type).toBe('playback')
    expect(getPlaybackAudioSessionType()).toBe('playback')
  })

  test('不存在 navigator.audioSession 时不抛错，类型返回 null', () => {
    delete nav.audioSession
    expect(() => ensurePlaybackAudioSession()).not.toThrow()
    expect(getPlaybackAudioSessionType()).toBeNull()
  })

  test('type 只读（赋值抛错）时不向上抛', () => {
    nav.audioSession = {
      get type() {
        return 'auto'
      },
      set type(_v: string) {
        throw new Error('readonly')
      },
    }
    expect(() => ensurePlaybackAudioSession()).not.toThrow()
    expect(getPlaybackAudioSessionType()).toBe('auto')
  })

  test('创建 analyser 时会声明 playback（不可逆路由的同一步）', () => {
    ;(window as any).AudioContext = MockAudioCtx
    nav.audioSession = { type: 'auto' }
    getOrCreateAnalyser(document.createElement('audio'))
    expect(nav.audioSession.type).toBe('playback')
  })
})

describe("非标准 'interrupted' 状态的恢复", () => {
  test('interrupted 时 play 事件会 resume', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const audio = document.createElement('audio')
    const state = getOrCreateAnalyser(audio)!
    const resume = (state.ctx as any).resume
    ;(state.ctx as any).state = 'interrupted'

    audio.dispatchEvent(new Event('play'))
    expect(resume).toHaveBeenCalledTimes(1)
  })

  test('已在播放 + interrupted：下一个 click 手势恢复（只一次）', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const audio = document.createElement('audio')
    Object.defineProperty(audio, 'paused', { configurable: true, value: false })
    Object.defineProperty(audio, 'currentTime', { configurable: true, value: 5 })

    const state = getOrCreateAnalyser(audio)!
    const resume = (state.ctx as any).resume
    ;(state.ctx as any).state = 'interrupted'

    expect(resume).not.toHaveBeenCalled()
    document.dispatchEvent(new Event('click'))
    expect(resume).toHaveBeenCalledTimes(1)
    document.dispatchEvent(new Event('click'))
    expect(resume).toHaveBeenCalledTimes(1)
  })

  test('closed 状态也视为需要恢复', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const audio = document.createElement('audio')
    const state = getOrCreateAnalyser(audio)!
    const resume = (state.ctx as any).resume
    ;(state.ctx as any).state = 'closed'

    audio.dispatchEvent(new Event('play'))
    expect(resume).toHaveBeenCalledTimes(1)
  })
})

describe('readSpectrumOrNull', () => {
  test('running 时返回真实条高', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const state = getOrCreateAnalyser(document.createElement('audio'))!
    ;(state.ctx as any).state = 'running'
    const bars = readSpectrumOrNull(state)
    expect(bars).not.toBeNull()
    expect(bars!).toHaveLength(DEFAULT_BAR_COUNT)
    expect(bars![0]).toBeCloseTo(1, 5)
  })

  test("suspended / interrupted / closed 一律返回 null", () => {
    ;(window as any).AudioContext = MockAudioCtx
    const state = getOrCreateAnalyser(document.createElement('audio'))!
    for (const s of ['suspended', 'interrupted', 'closed']) {
      ;(state.ctx as any).state = s
      expect(readSpectrumOrNull(state)).toBeNull()
    }
  })
})

describe('attachVisibilityRecovery', () => {
  const setVisibility = (v: string) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: v })
  }

  afterEach(() => {
    setVisibility('visible')
    delete (navigator as any).audioSession
  })

  test('回到 visible 时恢复非 running 的 context 并重申 playback', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const nav = navigator as any

    const state = getOrCreateAnalyser(document.createElement('audio'))!
    // 必须在创建 analyser 之后再设置 'auto'：getOrCreateAnalyser 自身会调用
    // ensurePlaybackAudioSession() 把 type 写成 'playback'。若提前设置，这条断言
    // 会被建图那一步"预置"成功，无法验证 onVisible 是否真的重申了 playback。
    // 此刻 audioSession 仍是 undefined，建图时的声明是 no-op。
    nav.audioSession = { type: 'auto' }

    const resume = (state.ctx as any).resume
    ;(state.ctx as any).state = 'interrupted'

    const detach = attachVisibilityRecovery(state)

    setVisibility('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    expect(resume).not.toHaveBeenCalled()

    setVisibility('visible')
    document.dispatchEvent(new Event('visibilitychange'))
    expect(resume).toHaveBeenCalledTimes(1)
    expect(nav.audioSession.type).toBe('playback')

    detach()
  })

  test('detach 之后不再响应', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const state = getOrCreateAnalyser(document.createElement('audio'))!
    const resume = (state.ctx as any).resume
    ;(state.ctx as any).state = 'suspended'

    const detach = attachVisibilityRecovery(state)
    detach()

    setVisibility('visible')
    document.dispatchEvent(new Event('visibilitychange'))
    expect(resume).not.toHaveBeenCalled()
  })

  test('running 时回到 visible 不调 resume', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const state = getOrCreateAnalyser(document.createElement('audio'))!
    const resume = (state.ctx as any).resume
    ;(state.ctx as any).state = 'running'

    const detach = attachVisibilityRecovery(state)
    setVisibility('visible')
    document.dispatchEvent(new Event('visibilitychange'))
    expect(resume).not.toHaveBeenCalled()
    detach()
  })
})

describe('installVisibilityRecovery（与图同寿命，跨路由不卸载）', () => {
  const makeDoc = (visibility: string = 'visible') => {
    const doc = document.implementation.createHTMLDocument('t')
    Object.defineProperty(doc, 'visibilityState', { configurable: true, value: visibility })
    return doc
  }

  test('幂等：重复安装只注册一次，visible 时只 resume 一次', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const doc = makeDoc('hidden')
    const state = getOrCreateAnalyser(document.createElement('audio'))!
    const resume = (state.ctx as any).resume
    ;(state.ctx as any).state = 'interrupted'

    installVisibilityRecovery(state, doc)
    installVisibilityRecovery(state, doc)

    Object.defineProperty(doc, 'visibilityState', { configurable: true, value: 'visible' })
    doc.dispatchEvent(new Event('visibilitychange'))
    expect(resume).toHaveBeenCalledTimes(1)
  })

  test('不返回 detach：调用方无法卸载它（这正是跨路由仍可恢复的原因）', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const doc = makeDoc('hidden')
    const state = getOrCreateAnalyser(document.createElement('audio'))!
    const resume = (state.ctx as any).resume
    ;(state.ctx as any).state = 'suspended'

    expect(installVisibilityRecovery(state, doc)).toBeUndefined()

    Object.defineProperty(doc, 'visibilityState', { configurable: true, value: 'visible' })
    doc.dispatchEvent(new Event('visibilitychange'))
    expect(resume).toHaveBeenCalledTimes(1)
  })
})
