import React from 'react'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import MoviePlay from '../index'
import { startHlsWithStartBuffer } from '../hlsStart'

jest.mock('dplayer', () =>
  jest.fn().mockImplementation(() => ({
    destroy: jest.fn(),
    play: jest.fn(),
    pause: jest.fn(),
  }))
)

jest.mock('../hlsStart', () => ({
  startHlsWithStartBuffer: jest.fn(() => ({ hls: { destroy: jest.fn() }, cancel: jest.fn() })),
}))

import DPlayer from 'dplayer'

const movie = { name: '测试电影', playUrl: '/remote/movies/stream?filePath=test%5Coutput.m3u8' }
const STREAM_URL = 'https://syswing.icu/api/Remote/movies/stream?filePath=test%5Coutput.m3u8'

const renderPlay = (state: any = { movie }) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: '/movie/play', state }]}>
      <MoviePlay />
    </MemoryRouter>
  )

describe('MoviePlay', () => {
  // jest 配置 resetMocks: true 会在每个用例前清掉 mockImplementation，这里重新挂上
  beforeEach(() => {
    ;(DPlayer as jest.Mock).mockImplementation(() => ({
      destroy: jest.fn(),
      play: jest.fn(),
      pause: jest.fn(),
    }))
    ;(DPlayer as jest.Mock).mockClear()
    ;(startHlsWithStartBuffer as jest.Mock).mockImplementation(() => ({
      hls: { destroy: jest.fn() },
      cancel: jest.fn(),
    }))
    ;(startHlsWithStartBuffer as jest.Mock).mockClear()
  })

  test('用 customHls 类型创建 DPlayer，autoplay 关闭，等缓冲就绪后开播', () => {
    renderPlay()
    expect(screen.getByText('测试电影')).toBeInTheDocument()
    const config = (DPlayer as jest.Mock).mock.calls[0][0]
    expect(config.video.url).toBe(STREAM_URL)
    expect(config.video.type).toBe('customHls')
    expect(config.autoplay).toBe(false)
    expect(typeof config.video.customType.customHls).toBe('function')
    expect(config.container).toBeInstanceOf(HTMLElement)
  })

  test('customType 回调用 streamUrl 初始化 hls，onReady 触发播放', () => {
    renderPlay()
    const config = (DPlayer as jest.Mock).mock.calls[0][0]
    const player = { play: jest.fn() }
    const video = document.createElement('video')
    config.video.customType.customHls(video, player)

    expect(startHlsWithStartBuffer).toHaveBeenCalledTimes(1)
    const args = (startHlsWithStartBuffer as jest.Mock).mock.calls[0][0]
    expect(args.url).toBe(STREAM_URL)
    expect(args.video).toBe(video)
    args.onReady()
    expect(player.play).toHaveBeenCalledTimes(1)
  })

  test('卸载时先 cancel 并销毁 hls，再销毁 DPlayer', () => {
    const { unmount } = renderPlay()
    const config = (DPlayer as jest.Mock).mock.calls[0][0]
    config.video.customType.customHls(document.createElement('video'), { play: jest.fn() })
    const session = (startHlsWithStartBuffer as jest.Mock).mock.results[0].value
    const dp = (DPlayer as jest.Mock).mock.results[0].value
    unmount()
    expect(session.cancel).toHaveBeenCalledTimes(1)
    expect(session.hls.destroy).toHaveBeenCalledTimes(1)
    expect(dp.destroy).toHaveBeenCalledTimes(1)
    expect(session.cancel.mock.invocationCallOrder[0]).toBeLessThan(
      session.hls.destroy.mock.invocationCallOrder[0]
    )
    expect(session.hls.destroy.mock.invocationCallOrder[0]).toBeLessThan(
      dp.destroy.mock.invocationCallOrder[0]
    )
  })

  test('无 movie 时展示空态且不创建播放器', () => {
    renderPlay({})
    expect(screen.getByText('未获取到播放信息')).toBeInTheDocument()
    expect(DPlayer).not.toHaveBeenCalled()
  })
})
