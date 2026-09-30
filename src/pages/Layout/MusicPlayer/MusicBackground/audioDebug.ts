export const AUDIO_DEBUG_STORAGE_KEY = 'audio-debug'
export const AUDIO_DEBUG_QUERY_PARAM = 'audiodbg'
export const DEBUG_EVENT_LIMIT = 20

export interface DebugEvent {
  t: number
  kind: string
  detail: string
}

// 保留最新 max 条（时间正序）。返回新数组，不改入参。
export function pushEvent(
  log: DebugEvent[],
  event: DebugEvent,
  max: number = DEBUG_EVENT_LIMIT,
): DebugEvent[] {
  const next = log.length >= max ? log.slice(log.length - max + 1) : log.slice()
  next.push(event)
  return next
}

export function hasAudioDebugParam(search: string): boolean {
  return new URLSearchParams(search).has(AUDIO_DEBUG_QUERY_PARAM)
}

// ?audiodbg=1 或 localStorage 标记任一命中即开启
export function isAudioDebugEnabled(search: string): boolean {
  if (hasAudioDebugParam(search)) return true
  try {
    return localStorage.getItem(AUDIO_DEBUG_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

// 把 URL 参数固化成 localStorage 标记，测试期间刷新/导航后仍然开启
export function persistAudioDebugFlag(search: string): void {
  if (!hasAudioDebugParam(search)) return
  try {
    localStorage.setItem(AUDIO_DEBUG_STORAGE_KEY, '1')
  } catch {
    // 隐私模式可能不可写：本次会话仍由 URL 参数生效
  }
}

export function formatDebugTime(t: number, t0: number): string {
  return `+${((t - t0) / 1000).toFixed(1)}s`
}
