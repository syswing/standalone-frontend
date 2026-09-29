import {
  AUDIO_DEBUG_STORAGE_KEY,
  DEBUG_EVENT_LIMIT,
  formatDebugTime,
  hasAudioDebugParam,
  isAudioDebugEnabled,
  persistAudioDebugFlag,
  pushEvent,
  type DebugEvent,
} from '../audioDebug'

const ev = (t: number): DebugEvent => ({ t, kind: 'k', detail: `d${t}` })

beforeEach(() => {
  localStorage.clear()
})

describe('pushEvent', () => {
  test('保留最新 max 条，顺序不变', () => {
    let log: DebugEvent[] = []
    for (let i = 1; i <= 5; i++) log = pushEvent(log, ev(i), 3)
    expect(log.map((e) => e.t)).toEqual([3, 4, 5])
  })

  test('不超过上限时不裁剪，且不修改入参', () => {
    const first = ev(1)
    const log: DebugEvent[] = [first]
    const next = pushEvent(log, ev(2), 5)
    expect(next).toHaveLength(2)
    expect(log).toHaveLength(1)
  })

  test('默认上限为 DEBUG_EVENT_LIMIT', () => {
    let log: DebugEvent[] = []
    for (let i = 0; i < DEBUG_EVENT_LIMIT + 5; i++) log = pushEvent(log, ev(i))
    expect(log).toHaveLength(DEBUG_EVENT_LIMIT)
  })
})

describe('开关判定', () => {
  test('URL 参数命中即启用，并写入 localStorage', () => {
    expect(hasAudioDebugParam('?audiodbg=1')).toBe(true)
    expect(isAudioDebugEnabled('?audiodbg=1')).toBe(true)
    persistAudioDebugFlag('?audiodbg=1')
    expect(localStorage.getItem(AUDIO_DEBUG_STORAGE_KEY)).toBe('1')
  })

  test('无参数时看 localStorage 标记', () => {
    expect(isAudioDebugEnabled('')).toBe(false)
    localStorage.setItem(AUDIO_DEBUG_STORAGE_KEY, '1')
    expect(isAudioDebugEnabled('')).toBe(true)
  })

  test('无参数时 persist 不写标记', () => {
    persistAudioDebugFlag('')
    expect(localStorage.getItem(AUDIO_DEBUG_STORAGE_KEY)).toBeNull()
  })

  test('参数名出现在其他 key 上不算命中', () => {
    expect(isAudioDebugEnabled('?other=1')).toBe(false)
  })
})

describe('formatDebugTime', () => {
  test('输出相对起点的秒数，一位小数', () => {
    expect(formatDebugTime(12_500, 10_000)).toBe('+2.5s')
    expect(formatDebugTime(10_000, 10_000)).toBe('+0.0s')
  })
})
