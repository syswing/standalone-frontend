import React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material'
import MiddlePanel from '../MiddlePanel'

const mockAudio = {
  isMusicPlaying: false,
  volume: 70,
  setVolume: jest.fn(),
  isMuted: false,
  setIsMuted: jest.fn(),
  toggleMute: jest.fn(),
  togglePlay: jest.fn(),
  playNext: jest.fn(),
  playPrevious: jest.fn(),
  isShuffleOn: false,
  setIsShuffleOn: jest.fn(),
}

jest.mock('contexts/AudioContext', () => ({
  useAudio: () => mockAudio,
}), { virtual: true })

const routes = [
  { id: 1, path: '/articles', title: '笔记', isDeleted: false, isActive: true },
  { id: 2, path: '/music', title: '音乐', isDeleted: false, isActive: true },
]

const renderPanel = ({
  isMobile = true,
  path = '/music',
}: { isMobile?: boolean; path?: string } = {}) => {
  const props = {
    isMobile,
    widths: isMobile
      ? { left: '0%', middle: '100%', right: '0%' }
      : { left: 'auto', middle: '960px', right: 'auto' },
    isDarkMode: false,
    currentBlog: {},
    setMobileMenuOpen: jest.fn(),
    setMobileTocOpen: jest.fn(),
    theme: createTheme(),
    routes,
    backgroundImageUrl: '',
    toggleTheme: jest.fn(),
    isMiddleCollapsed: false,
    setIsMiddleCollapsed: jest.fn(),
  }
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <ThemeProvider theme={createTheme()}>
        <MiddlePanel {...props} />
      </ThemeProvider>
    </MemoryRouter>,
  )
  return { ...view, props }
}

beforeEach(() => {
  Object.values(mockAudio).forEach((value) => {
    if (typeof value === 'function' && 'mockClear' in value) value.mockClear()
  })
})

test.each(['/music', '/articles'])('导航条与明暗切换在 %s 页面存在', (path) => {
  renderPanel({ isMobile: true, path })
  const nav = screen.getByTestId('middle-nav')
  expect(nav).toBeInTheDocument()
  expect(within(nav).getByRole('button', { name: '切换到暗色模式' })).toBeInTheDocument()
})

test('移动端顶部导航包含播放按钮、音量滑块、明暗与收起按钮', () => {
  const { props } = renderPanel({ isMobile: true })
  const nav = screen.getByTestId('middle-nav')

  expect(within(nav).queryByRole('button', { name: '随机播放' })).not.toBeInTheDocument()
  expect(within(nav).getByRole('button', { name: '上一首' })).toBeInTheDocument()
  expect(within(nav).getByRole('button', { name: '播放' })).toBeInTheDocument()
  expect(within(nav).getByRole('button', { name: '下一首' })).toBeInTheDocument()
  expect(within(nav).getByRole('button', { name: '静音' })).toBeInTheDocument()
  expect(within(nav).getByRole('slider', { name: '音量' })).toBeInTheDocument()
  expect(within(nav).getByRole('slider', { name: '音量' }).closest('.MuiSlider-root')).toHaveStyle({
    color: 'rgb(255, 255, 255)',
  })

  fireEvent.click(within(nav).getByRole('button', { name: '下一首' }))
  expect(mockAudio.playNext).toHaveBeenCalled()
  fireEvent.click(within(nav).getByRole('button', { name: '上一首' }))
  expect(mockAudio.playPrevious).toHaveBeenCalled()
  fireEvent.click(within(nav).getByRole('button', { name: '播放' }))
  expect(mockAudio.togglePlay).toHaveBeenCalled()
  fireEvent.click(within(nav).getByRole('button', { name: '静音' }))
  expect(mockAudio.toggleMute).toHaveBeenCalled()

  fireEvent.click(within(nav).getByRole('button', { name: '切换到暗色模式' }))
  expect(props.toggleTheme).toHaveBeenCalled()
  fireEvent.click(within(nav).getByRole('button', { name: '收起' }))
  expect(props.setIsMiddleCollapsed).toHaveBeenCalledWith(true)
})

test('移动端左上角菜单按钮为白色', () => {
  renderPanel({ isMobile: true })
  const menu = screen.getByRole('button', { name: 'menu' })
  expect(menu).toHaveStyle({ color: 'rgb(255, 255, 255)' })
})

test('桌面端左上角路由按钮为白色，选中项为白底深色文字', () => {
  renderPanel({ isMobile: false })
  const active = screen.getByRole('link', { name: '音乐' })
  expect(active).toHaveStyle({ color: 'rgb(15, 23, 42)', backgroundColor: 'rgb(255, 255, 255)' })
  const inactive = screen.getByRole('link', { name: '笔记' })
  expect(inactive).toHaveStyle({ color: 'rgb(255, 255, 255)' })
})

test('桌面端顶部导航同步包含播放控制、明暗与收起按钮', () => {
  const { props } = renderPanel({ isMobile: false })
  const nav = screen.getByTestId('middle-nav')

  expect(within(nav).getByRole('link', { name: '笔记' })).toBeInTheDocument()
  expect(within(nav).getByRole('button', { name: '播放' })).toBeInTheDocument()
  expect(within(nav).getByRole('slider', { name: '音量' })).toBeInTheDocument()
  expect(within(nav).getByRole('button', { name: '切换到暗色模式' })).toBeInTheDocument()

  fireEvent.click(within(nav).getByRole('button', { name: '收起' }))
  expect(props.setIsMiddleCollapsed).toHaveBeenCalledWith(true)
})
