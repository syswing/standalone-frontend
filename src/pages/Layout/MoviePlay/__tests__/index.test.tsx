import React from 'react'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import MoviePlay from '../index'
import Hls from 'hls.js'

jest.mock('dplayer', () =>
  jest.fn().mockImplementation(() => ({
    destroy: jest.fn(),
    play: jest.fn(),
    pause: jest.fn(),
  }))
)

import DPlayer from 'dplayer'

const movie = { name: '测试电影', playUrl: '/remote/movies/stream?filePath=test%5Coutput.m3u8' }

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
  })

  test('用 hls 类型创建 DPlayer 播放 streamUrl', () => {
    renderPlay()
    expect(screen.getByText('测试电影')).toBeInTheDocument()
    const config = (DPlayer as jest.Mock).mock.calls[0][0]
    expect(config.video.url).toBe('https://syswing.icu/api/Remote/movies/stream?filePath=test%5Coutput.m3u8')
    expect(config.video.type).toBe('hls')
    expect(config.autoplay).toBe(true)
    expect(config.container).toBeInstanceOf(HTMLElement)
    // dplayer 1.27 的 hls 类型读取全局 window.Hls，组件需先赋值才能解码 m3u8
    expect((window as any).Hls).toBe(Hls)
  })

  test('卸载时销毁 DPlayer', () => {
    const { unmount } = renderPlay()
    const instance = (DPlayer as jest.Mock).mock.results[0].value
    unmount()
    expect(instance.destroy).toHaveBeenCalledTimes(1)
  })

  test('无 movie 时展示空态且不创建播放器', () => {
    renderPlay({})
    expect(screen.getByText('未获取到播放信息')).toBeInTheDocument()
    expect(DPlayer).not.toHaveBeenCalled()
  })
})
