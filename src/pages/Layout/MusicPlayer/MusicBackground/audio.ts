export const DEFAULT_BAR_COUNT = 64
export const SMOOTH_DECAY = 0.9

// 二次分组：低频桶更密（bass 细节多），高频桶更宽。
export function downsampleFrequency(
  data: Uint8Array,
  barCount: number = DEFAULT_BAR_COUNT,
): Float32Array {
  const maxBin = data.length
  const bars = new Float32Array(barCount)
  for (let i = 0; i < barCount; i++) {
    const lo = Math.floor(Math.pow(i / barCount, 2) * maxBin)
    const hi = Math.max(lo + 1, Math.floor(Math.pow((i + 1) / barCount, 2) * maxBin))
    let sum = 0
    for (let j = lo; j < hi; j++) sum += data[j]
    bars[i] = sum / (hi - lo) / 255
  }
  return bars
}

// 上升即时、回落按 decay 衰减（条有惯性）。
export function smoothBars(
  target: Float32Array,
  current: Float32Array,
  decay: number = SMOOTH_DECAY,
): Float32Array {
  const out = new Float32Array(current.length)
  for (let i = 0; i < current.length; i++) {
    out[i] = Math.max(target[i], current[i] * decay)
  }
  return out
}

export function barsToUint8(bars: Float32Array): Uint8Array {
  const out = new Uint8Array(bars.length)
  for (let i = 0; i < bars.length; i++) {
    out[i] = Math.round(Math.min(1, Math.max(0, bars[i])) * 255)
  }
  return out
}

export interface AnalyserState {
  ctx: AudioContext
  analyser: AnalyserNode
  data: Uint8Array
}

// createMediaElementSource 对同一元素只能调用一次，故按元素缓存。
const analyserCache = new WeakMap<HTMLAudioElement, AnalyserState>()

export function getOrCreateAnalyser(audio: HTMLAudioElement): AnalyserState | null {
  const cached = analyserCache.get(audio)
  if (cached) return cached

  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null

  try {
    const ctx = new Ctor()
    const source = ctx.createMediaElementSource(audio)
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 1024
    source.connect(analyser)
    analyser.connect(ctx.destination)

    // Chrome 自动播放策略下，无用户手势创建的 AudioContext 处于 suspended；
    // 媒体元素输出被路由到该 context，suspended 会静音，首次 play 时恢复。
    // 正常路径：首次 play（用户手势）时恢复 suspended context。
    audio.addEventListener('play', () => {
      if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined)
    }, { once: true })

    // 进入页面时音乐可能已在播放（全局播放开关先于 /music 挂载触发过 play，
    // 之后不再有 play 事件）→ 在下一个用户手势恢复。
    if (!audio.paused && audio.currentTime > 0 && ctx.state === 'suspended') {
      const onGesture = () => {
        document.removeEventListener('pointerdown', onGesture)
        document.removeEventListener('click', onGesture)
        if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined)
      }
      document.addEventListener('pointerdown', onGesture)
      document.addEventListener('click', onGesture)
    }

    const state: AnalyserState = {
      ctx,
      analyser,
      data: new Uint8Array(analyser.frequencyBinCount),
    }
    analyserCache.set(audio, state)
    return state
  } catch {
    return null
  }
}

export function readSpectrum(state: AnalyserState): Float32Array {
  state.analyser.getByteFrequencyData(state.data)
  return downsampleFrequency(state.data)
}
