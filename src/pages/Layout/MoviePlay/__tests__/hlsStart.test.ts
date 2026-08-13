import Hls from 'hls.js'
import { startHlsWithStartBuffer } from '../hlsStart'

jest.mock('hls.js', () => {
  class MockHls {
    static Events = { FRAG_BUFFERED: 'fragBuffered' }
    loadSource = jest.fn()
    attachMedia = jest.fn()
    destroy = jest.fn()
    on = jest.fn()
  }
  return { __esModule: true, default: MockHls }
})

const fragBufferedHandler = (hls: Hls) =>
  (hls.on as jest.Mock).mock.calls.find(([evt]) => evt === Hls.Events.FRAG_BUFFERED)?.[1]

afterEach(() => {
  jest.useRealTimers()
})

describe('startHlsWithStartBuffer', () => {
  test('挂载 hls，缓冲满 2 个 main 分片后触发 onReady（audio 分片不计，只触发一次）', () => {
    const video = document.createElement('video')
    const onReady = jest.fn()
    const { hls } = startHlsWithStartBuffer({ url: 'movie.m3u8', video, onReady })

    expect(hls.loadSource).toHaveBeenCalledWith('movie.m3u8')
    expect(hls.attachMedia).toHaveBeenCalledWith(video)

    const handle = fragBufferedHandler(hls)
    expect(handle).toBeDefined()
    handle({}, { frag: { type: 'audio' } })
    expect(onReady).not.toHaveBeenCalled()
    handle({}, { frag: { type: 'main' } })
    expect(onReady).not.toHaveBeenCalled()
    handle({}, { frag: { type: 'main' } })
    expect(onReady).toHaveBeenCalledTimes(1)
    handle({}, { frag: { type: 'main' } })
    expect(onReady).toHaveBeenCalledTimes(1)
  })

  test('10s 超时未缓冲满也触发 onReady', () => {
    jest.useFakeTimers()
    const video = document.createElement('video')
    const onReady = jest.fn()
    startHlsWithStartBuffer({ url: 'movie.m3u8', video, onReady })

    jest.advanceTimersByTime(10000)
    expect(onReady).toHaveBeenCalledTimes(1)
  })

  test('cancel 后超时不再触发 onReady', () => {
    jest.useFakeTimers()
    const video = document.createElement('video')
    const onReady = jest.fn()
    const { cancel } = startHlsWithStartBuffer({ url: 'movie.m3u8', video, onReady })

    cancel()
    jest.advanceTimersByTime(10000)
    expect(onReady).not.toHaveBeenCalled()
  })

  test('已缓冲满 2 分片后，超时不再重复触发 onReady', () => {
    jest.useFakeTimers()
    const video = document.createElement('video')
    const onReady = jest.fn()
    const { hls } = startHlsWithStartBuffer({ url: 'movie.m3u8', video, onReady })
    const handle = fragBufferedHandler(hls)

    handle({}, { frag: { type: 'main' } })
    handle({}, { frag: { type: 'main' } })
    expect(onReady).toHaveBeenCalledTimes(1)

    jest.advanceTimersByTime(10000)
    expect(onReady).toHaveBeenCalledTimes(1)
  })
})
