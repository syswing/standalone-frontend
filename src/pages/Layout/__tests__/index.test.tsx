import React from 'react'
import { render, screen } from '@testing-library/react'
import Layout from '../index'

let mockWidth: number | undefined = 390
let mockCoarsePointer = false

window.matchMedia = jest.fn()

jest.mock('hooks/useWindowSize', () => ({
  __esModule: true,
  default: () => ({ width: mockWidth, height: 844 }),
}), { virtual: true })

jest.mock('react-redux', () => ({
  useDispatch: () => jest.fn(),
  useSelector: (selector: (state: unknown) => unknown) =>
    selector({
      routesReducer: { routes: [] },
      currentBlogReducer: { currentBlog: {} },
      bingPicSliceReducer: { bingPic: null, current: 0, bingUrl: '' },
    }),
}))

jest.mock('react-router-dom', () => ({
  useLocation: () => ({ pathname: '/music' }),
}))

jest.mock('../../../hooks/useApi', () => ({ fetchRoutes: jest.fn() }))
jest.mock('contexts/AudioContext', () => ({
  useAudio: () => ({
    audioRef: { current: null },
    isMusicPlaying: false,
  }),
}), { virtual: true })

jest.mock('../LeftPanel', () => () => null)
jest.mock('../MiddlePanel', () => () => null)
jest.mock('../RightPanel', () => () => null)
jest.mock('../MusicPlayer/MusicBackground', () => () => <div data-testid="music-spectrum" />)

describe('Layout music spectrum', () => {
  beforeEach(() => {
    ;(window.matchMedia as jest.Mock).mockImplementation(() => ({
      matches: mockCoarsePointer,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }))
  })

  // 伴播元素方案下，频谱不再路由主音频元素，iOS/移动端挂载也不会破坏锁屏出声，
  // 因此音乐页在任意视口/设备类型下都应挂载频谱。
  test('视口宽度尚未确定时挂载频谱', () => {
    mockWidth = undefined
    render(<Layout />)

    expect(screen.getByTestId('music-spectrum')).toBeInTheDocument()
  })

  test('手机端音乐页挂载频谱', () => {
    mockWidth = 390
    render(<Layout />)

    expect(screen.getByTestId('music-spectrum')).toBeInTheDocument()
  })

  test('宽视口触摸设备挂载频谱', () => {
    mockWidth = 1024
    mockCoarsePointer = true
    render(<Layout />)

    expect(screen.getByTestId('music-spectrum')).toBeInTheDocument()
  })

  test('桌面端音乐页继续挂载频谱', () => {
    mockWidth = 1280
    mockCoarsePointer = false
    render(<Layout />)

    expect(screen.getByTestId('music-spectrum')).toBeInTheDocument()
  })
})
