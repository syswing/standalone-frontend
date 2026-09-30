export const DEFAULT_BAR_COUNT = 64
export const SMOOTH_DECAY = 0.9

// 二次分组：低频桶更密（bass 细节多），高频桶更宽。
export function downsampleFrequency(
  data: Uint8Array,
  barCount: number = DEFAULT_BAR_COUNT,
): Float32Array {
  const maxBin = data.length
  const bars = new Float32Array(barCount)
  // 防御：当 barCount > maxBin 或 barCount <= 0 时直接返回全 0，避免除零 / 越界 NaN
  if (barCount <= 0 || maxBin === 0) return bars
  for (let i = 0; i < barCount; i++) {
    const loRaw = Math.floor(Math.pow(i / barCount, 2) * maxBin)
    const hiRaw = Math.floor(Math.pow((i + 1) / barCount, 2) * maxBin)
    const lo = Math.min(Math.max(loRaw, 0), maxBin)
    const hi = Math.min(Math.max(hiRaw, lo + 1), maxBin)
    if (lo >= hi) {
      bars[i] = 0
      continue
    }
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
  if (target.length !== current.length) {
    throw new RangeError(
      `smoothBars: target.length (${target.length}) must equal current.length (${current.length})`,
    )
  }
  const out = new Float32Array(current.length)
  for (let i = 0; i < current.length; i++) {
    // 防御：current[i] 可能为 NaN（来自除零），用 max(0,...) 兜底
    const prev = Number.isFinite(current[i]) ? Math.max(0, current[i]) : 0
    out[i] = Math.max(target[i], prev * decay)
  }
  return out
}

export function barsToUint8(bars: Float32Array | null | undefined): Uint8Array {
  const len = bars?.length ?? 0
  const out = new Uint8Array(len)
  for (let i = 0; i < len; i++) {
    const v = Number.isFinite(bars![i]) ? bars![i] : 0
    out[i] = Math.round(Math.min(1, Math.max(0, v)) * 255)
  }
  return out
}

export interface AnalyserState {
  ctx: AudioContext
  analyser: AnalyserNode
  // 复用的频谱原始 buffer，避免每帧 new Uint8Array 触发 GC
  freq: Uint8Array
  // 复用的下采样输出 buffer，避免每帧 new Float32Array 触发 GC
  scratch: Float32Array
}

// Safari 16.4+ / iOS 16.4+ 的 AudioSession：声明本页音频是「音乐播放」。
// 默认 'auto' 下 iOS 会在锁屏/切后台时中断 Web Audio 图，而被
// createMediaElementSource 路由进该图的媒体元素会随之静音（元素仍在"播放"）。
interface PlaybackAudioSession {
  type: string
}

function getAudioSession(): PlaybackAudioSession | null {
  const session = (navigator as Navigator & { audioSession?: PlaybackAudioSession }).audioSession
  return session ?? null
}

export function ensurePlaybackAudioSession(): void {
  const session = getAudioSession()
  if (!session) return
  try {
    session.type = 'playback'
  } catch {
    // Safari 16.4 早期实现里 type 可能只读
  }
}

export function getPlaybackAudioSessionType(): string | null {
  const session = getAudioSession()
  if (!session) return null
  try {
    return session.type
  } catch {
    return null
  }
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
    // 先把本页声明为音乐播放，再建立 Web Audio 图
    ensurePlaybackAudioSession()
    const ctx = new Ctor()
    const source = ctx.createMediaElementSource(audio)
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 1024
    source.connect(analyser)
    analyser.connect(ctx.destination)

    // Chrome 自动播放策略下，无用户手势创建的 AudioContext 处于 suspended；
    // 媒体元素输出被路由到该 context，suspended 会静音，首次 play 时恢复。
    // 判据用 !== 'running'：WebKit 在来电等中断场景会给出非标准的 'interrupted'，
    // 只判 'suspended' 会漏掉。
    const resumeIfNotRunning = () => {
      if (ctx.state !== 'running') void ctx.resume().catch(() => undefined)
    }
    audio.addEventListener('play', resumeIfNotRunning, { once: true })

    // 进入页面时音乐可能已在播放（全局播放开关先于 /music 挂载触发过 play，
    // 之后不再有 play 事件）→ 在下一个用户手势恢复。
    // { once: true } 让浏览器在触发一次后自动解绑，避免内存/分支残留。
    if (!audio.paused && audio.currentTime > 0 && ctx.state !== 'running') {
      const onGesture = () => {
        if (ctx.state !== 'running') void ctx.resume().catch(() => undefined)
      }
      document.addEventListener('pointerdown', onGesture, { once: true, capture: true })
      document.addEventListener('keydown', onGesture, { once: true, capture: true })
      document.addEventListener('click', onGesture, { once: true })
    }

    const state: AnalyserState = {
      ctx,
      analyser,
      freq: new Uint8Array(analyser.frequencyBinCount),
      scratch: new Float32Array(DEFAULT_BAR_COUNT),
    }
    analyserCache.set(audio, state)
    return state
  } catch {
    return null
  }
}

export function readSpectrum(state: AnalyserState): Float32Array {
  // 复用 freq，避免每帧分配 Uint8Array
  const buf = state.freq
  state.analyser.getByteFrequencyData(buf)
  // 复用 scratch，避免每帧分配 Float32Array
  const out = state.scratch
  const maxBin = buf.length
  const barCount = out.length
  for (let i = 0; i < barCount; i++) {
    const loRaw = Math.floor(Math.pow(i / barCount, 2) * maxBin)
    const hiRaw = Math.floor(Math.pow((i + 1) / barCount, 2) * maxBin)
    const lo = Math.min(Math.max(loRaw, 0), maxBin)
    const hi = Math.min(Math.max(hiRaw, lo + 1), maxBin)
    if (lo >= hi) {
      out[i] = 0
      continue
    }
    let sum = 0
    for (let j = lo; j < hi; j++) sum += buf[j]
    out[i] = sum / (hi - lo) / 255
  }
  return out
}

// context 被挂起/中断时 analyser 只会吐 0：这不是「音乐安静」，而是「取不到数据」。
// 返回 null 让调用方走平滑回落（喂 0），而不是把条子瞬间打成 0。
export function readSpectrumOrNull(state: AnalyserState): Float32Array | null {
  if (state.ctx.state !== 'running') return null
  return readSpectrum(state)
}

// 回到前台时恢复被 iOS 挂起/中断的 context，并重申 music playback 声明
// （来电等中断可能把 session 打回 'auto'）。返回 detach。
export function attachVisibilityRecovery(
  state: AnalyserState,
  doc: Document = document,
): () => void {
  const onVisible = () => {
    if (doc.visibilityState !== 'visible') return
    ensurePlaybackAudioSession()
    if (state.ctx.state !== 'running') void state.ctx.resume().catch(() => undefined)
  }
  doc.addEventListener('visibilitychange', onVisible)
  return () => doc.removeEventListener('visibilitychange', onVisible)
}

// 恢复监听必须与「图」同寿命，而不是与 /music 页面的挂载同寿命：图缓存在
// WeakMap 里跨路由存活，音乐也就继续在所有页面播放，所以离开 /music 后回到
// 前台仍需恢复（设计文档的「修复同样全局受益」依赖于此）。
// 因此只安装一次，且**故意不返回 detach** —— 调用方卸载时不应移除它。
const recoveryInstalled = new WeakSet<AnalyserState>()

export function installVisibilityRecovery(
  state: AnalyserState,
  doc: Document = document,
): void {
  if (recoveryInstalled.has(state)) return
  recoveryInstalled.add(state)
  attachVisibilityRecovery(state, doc)
}
