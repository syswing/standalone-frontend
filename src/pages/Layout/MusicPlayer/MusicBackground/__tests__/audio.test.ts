import {
  DEFAULT_BAR_COUNT,
  downsampleFrequency,
  smoothBars,
  barsToUint8,
  getOrCreateAnalyser,
  readSpectrum,
  syncCompanion,
  retryCompanion,
} from '../audio'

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
    createGain = jest.fn(() => ({
      gain: { value: 0 },
      connect: jest.fn(),
    }))
  }

  afterEach(() => {
    if (orig === undefined) delete (window as any).AudioContext
    else (window as any).AudioContext = orig
    Object.defineProperty(document, 'hidden', { configurable: true, value: false })
  })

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

  test('后台挂起后回到前台：visibilitychange 恢复 suspended context（可重复触发）', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const audio = document.createElement('audio')
    const state = getOrCreateAnalyser(audio)!
    const resume = (state.ctx as any).resume

    // 页面隐藏（后台）时不恢复
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
    expect(resume).not.toHaveBeenCalled()

    // 回到前台：恢复一次
    Object.defineProperty(document, 'hidden', { configurable: true, value: false })
    document.dispatchEvent(new Event('visibilitychange'))
    expect(resume).toHaveBeenCalledTimes(1)

    // 再次隐藏再前台：每次都恢复（非一次性）
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
    Object.defineProperty(document, 'hidden', { configurable: true, value: false })
    document.dispatchEvent(new Event('visibilitychange'))
    expect(resume).toHaveBeenCalledTimes(2)
  })

  test('context 已 running 时回到前台不重复 resume', () => {
    ;(window as any).AudioContext = MockAudioCtx
    const audio = document.createElement('audio')
    const state = getOrCreateAnalyser(audio)!
    const resume = (state.ctx as any).resume
    ;(state.ctx as any).state = 'running'

    Object.defineProperty(document, 'hidden', { configurable: true, value: false })
    document.dispatchEvent(new Event('visibilitychange'))
    expect(resume).not.toHaveBeenCalled()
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

describe('syncCompanion / retryCompanion', () => {
  const setPlaying = (el: HTMLAudioElement) => {
    Object.defineProperty(el, 'paused', { configurable: true, value: false })
  }
  const setPaused = (el: HTMLAudioElement) => {
    Object.defineProperty(el, 'paused', { configurable: true, value: true })
  }
  const stubPlay = (el: HTMLAudioElement, onPlay?: () => void) => {
    const play = jest.fn(() => {
      onPlay?.()
      return Promise.resolve()
    })
    Object.defineProperty(el, 'play', { configurable: true, value: play })
    return play
  }
  const stubPause = (el: HTMLAudioElement) => {
    const pause = jest.fn()
    Object.defineProperty(el, 'pause', { configurable: true, value: pause })
    return pause
  }

  test('主元素暂停 → 伴播元素跟随暂停', () => {
    const main = document.createElement('audio')
    const companion = document.createElement('audio')
    const pause = stubPause(companion)
    setPlaying(companion)
    syncCompanion(main, companion)
    expect(pause).toHaveBeenCalled()
  })

  test('主元素播放中 → 伴播元素启动一次 play（startAttempted 抑制每帧重试）', () => {
    const main = document.createElement('audio')
    const companion = document.createElement('audio')
    main.src = 'http://localhost/1.mp3'
    companion.src = main.src
    setPlaying(main)
    const play = stubPlay(companion)
    syncCompanion(main, companion)
    expect(play).toHaveBeenCalledTimes(1)
    // 再次同步（模拟下一帧）不重复 play
    syncCompanion(main, companion)
    expect(play).toHaveBeenCalledTimes(1)
  })

  test('play 成功后清除标记：暂停后再启动允许重新 play', () => {
    const main = document.createElement('audio')
    const companion = document.createElement('audio')
    main.src = 'http://localhost/1.mp3'
    companion.src = main.src
    setPlaying(main)
    const play = stubPlay(companion, () => setPlaying(companion))
    syncCompanion(main, companion) // 首次 play 成功 → companion.paused=false
    expect(play).toHaveBeenCalledTimes(1)
    syncCompanion(main, companion) // 下一帧：companion 播放中 → 清除 startAttempted
    setPaused(companion) // 模拟之后被暂停（如 iOS 后台回来）
    syncCompanion(main, companion)
    expect(play).toHaveBeenCalledTimes(2)
  })

  test('换曲：同步 src 与 currentTime', () => {
    const main = document.createElement('audio')
    const companion = document.createElement('audio')
    setPlaying(main)
    main.src = 'http://localhost/2.mp3'
    main.currentTime = 30
    companion.src = 'http://localhost/1.mp3'
    companion.currentTime = 5
    setPlaying(companion)
    syncCompanion(main, companion)
    expect(companion.src).toBe(main.src)
    expect(companion.currentTime).toBe(30)
  })

  test('漂移超过 0.5s 校正位置', () => {
    const main = document.createElement('audio')
    const companion = document.createElement('audio')
    setPlaying(main)
    setPlaying(companion)
    main.src = 'http://localhost/1.mp3'
    companion.src = main.src
    main.currentTime = 11
    companion.currentTime = 10
    syncCompanion(main, companion)
    expect(companion.currentTime).toBe(11)
  })

  test('主元素播放中但伴播无 src：不调用 play', () => {
    const main = document.createElement('audio')
    const companion = document.createElement('audio')
    setPlaying(main)
    const play = stubPlay(companion)
    syncCompanion(main, companion)
    expect(play).not.toHaveBeenCalled()
  })

  test('retryCompanion 清除被拦截标记并重试 play', () => {
    const main = document.createElement('audio')
    const companion = document.createElement('audio')
    main.src = 'http://localhost/1.mp3'
    companion.src = main.src
    setPlaying(main)
    const play = jest.fn(() => Promise.reject(new Error('blocked by autoplay policy')))
    Object.defineProperty(companion, 'play', { configurable: true, value: play })
    syncCompanion(main, companion) // 非手势被拦截 → 标记
    expect(play).toHaveBeenCalledTimes(1)
    // 直接再同步不会重试
    syncCompanion(main, companion)
    expect(play).toHaveBeenCalledTimes(1)
    // 用户手势内 retry → 重试
    retryCompanion(main, companion)
    expect(play).toHaveBeenCalledTimes(2)
  })
})
