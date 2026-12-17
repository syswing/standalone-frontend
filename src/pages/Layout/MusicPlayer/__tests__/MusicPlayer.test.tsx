import React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import MusicPlayer from '../index'

const playlist = Array.from({ length: 25 }, (_, index) => ({
  id: index + 1,
  title: `song${index}`,
  duration: 100,
  cover: '',
  url: `/play/${index}.mp3`,
}))

const mockAudio = {
  audioRef: { current: null },
  isMusicPlaying: false,
  playlist,
  currentTrack: playlist[0],
  currentTrackIndex: 0,
  volume: 70,
  setVolume: jest.fn(),
  isPlaylistLoading: false,
  queue: null,
  setQueue: jest.fn(),
  playTrack: jest.fn(),
  togglePlay: jest.fn(),
  playNext: jest.fn(),
  playPrevious: jest.fn(),
  repeatMode: 'off',
  setRepeatMode: jest.fn(),
  isShuffleOn: false,
  setIsShuffleOn: jest.fn(),
}

jest.mock('contexts/AudioContext', () => ({
  useAudio: () => mockAudio,
}), { virtual: true })

const setMatchMedia = (isMobile: boolean) => {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: isMobile && query.includes('max-width'),
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })) as any
}

const scrollToBottom = (element: HTMLElement) => {
  Object.defineProperty(element, 'scrollHeight', { configurable: true, value: 1000 })
  Object.defineProperty(element, 'clientHeight', { configurable: true, value: 300 })
  Object.defineProperty(element, 'scrollTop', { configurable: true, writable: true, value: 700 })
  fireEvent.scroll(element)
}

beforeEach(() => {
  localStorage.clear()
  setMatchMedia(false)
  mockAudio.repeatMode = 'off'
  mockAudio.isShuffleOn = false
  mockAudio.setQueue.mockClear()
  mockAudio.setIsShuffleOn.mockClear()
  mockAudio.setRepeatMode.mockClear()
  mockAudio.setRepeatMode.mockImplementation((updater) => {
    mockAudio.repeatMode = typeof updater === 'function' ? updater(mockAudio.repeatMode) : updater
  })
  mockAudio.setIsShuffleOn.mockImplementation((updater) => {
    mockAudio.isShuffleOn = typeof updater === 'function' ? updater(mockAudio.isShuffleOn) : updater
  })
})

test('桌面端初始加载 10 首', () => {
  render(<MusicPlayer />)
  expect(screen.getByText('song9')).toBeInTheDocument()
  expect(screen.queryByText('song10')).not.toBeInTheDocument()
})

test('切到长列表中靠后的歌曲时只渲染视口附近的行', () => {
  const bigPlaylist = Array.from({ length: 736 }, (_, index) => ({
    id: index + 1,
    title: `song${index}`,
    duration: 100,
    cover: '',
    url: `/play/${index}.mp3`,
  }))
  const prevPlaylist = mockAudio.playlist
  const prevTrack = mockAudio.currentTrack
  const prevIndex = mockAudio.currentTrackIndex
  const prevClientHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientHeight')
  const prevResizeObserver = (global as any).ResizeObserver

  try {
    mockAudio.playlist = bigPlaylist
    mockAudio.currentTrack = bigPlaylist[0]
    mockAudio.currentTrackIndex = 0
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 300 })
    ;(global as any).ResizeObserver = class {
      observe() {}
      disconnect() {}
    }

    const { rerender } = render(<MusicPlayer />)
    const countRows = () =>
      document.querySelectorAll('[data-testid="music-track-list"] .MuiListItemButton-root').length
    expect(countRows()).toBeLessThan(50)

    mockAudio.currentTrackIndex = 500
    mockAudio.currentTrack = bigPlaylist[500]
    rerender(<MusicPlayer />)
    expect(countRows()).toBeLessThan(50)
    expect(screen.getByText('song500')).toBeInTheDocument()
  } finally {
    mockAudio.playlist = prevPlaylist
    mockAudio.currentTrack = prevTrack
    mockAudio.currentTrackIndex = prevIndex
    if (prevClientHeight) {
      Object.defineProperty(HTMLElement.prototype, 'clientHeight', prevClientHeight)
    } else {
      delete (HTMLElement.prototype as any).clientHeight
    }
    ;(global as any).ResizeObserver = prevResizeObserver
  }
})

test('播放列表滚动到底部加载下一批歌曲', () => {
  render(<MusicPlayer />)

  scrollToBottom(screen.getByTestId('music-track-list'))

  expect(screen.getByText('song10')).toBeInTheDocument()
  expect(screen.getByText('song11')).toBeInTheDocument()
  expect(screen.getAllByText('song0').length).toBeGreaterThan(0)
})

test('移动端初始加载 5 首，滚动后追加下一批', () => {
  setMatchMedia(true)
  render(<MusicPlayer />)
  expect(screen.getByText('song4')).toBeInTheDocument()
  expect(screen.queryByText('song5')).not.toBeInTheDocument()

  scrollToBottom(screen.getByTestId('music-track-list'))

  expect(screen.getByText('song5')).toBeInTheDocument()
  expect(screen.getByText('song9')).toBeInTheDocument()
  expect(screen.queryByText('song10')).not.toBeInTheDocument()
})

test('列表内容未撑满容器时自动补足到可滚动', () => {
  setMatchMedia(true)
  render(<MusicPlayer />)
  const list = screen.getByTestId('music-track-list')
  Object.defineProperty(list, 'clientHeight', { configurable: true, value: 300 })
  Object.defineProperty(list, 'scrollHeight', {
    configurable: true,
    get: () => list.querySelectorAll('.MuiListItemButton-root').length * 50,
  })

  fireEvent.change(screen.getByPlaceholderText('搜索歌曲...'), { target: { value: 'song1' } })

  expect(screen.getByText('song18')).toBeInTheDocument()
  expect(screen.queryByText('song19')).not.toBeInTheDocument()
})

test('最近爱听列表滚动到底部加载下一批收藏歌曲', () => {
  const liked = Array.from({ length: 12 }, (_, index) => ({
    url: `/liked/${index}.mp3`,
    title: `liked${index}`,
    cover: '',
    duration: 100,
    likedAt: index,
  }))
  localStorage.setItem('music.likedTracks.v1', JSON.stringify(liked))
  render(<MusicPlayer />)

  fireEvent.click(screen.getByRole('tab', { name: /最近爱听/ }))
  expect(screen.getByText('liked9')).toBeInTheDocument()
  expect(screen.queryByText('liked10')).not.toBeInTheDocument()

  scrollToBottom(screen.getByTestId('music-track-list'))

  expect(screen.getByText('liked10')).toBeInTheDocument()
  expect(screen.getByText('liked11')).toBeInTheDocument()
})

test('点击心形收藏后出现在最近爱听并写入 localStorage', () => {
  render(<MusicPlayer />)

  fireEvent.click(screen.getAllByLabelText('收藏')[3])

  expect(screen.getByRole('tab', { name: /最近爱听 \(1\)/ })).toBeInTheDocument()
  const saved = JSON.parse(localStorage.getItem('music.likedTracks.v1') || '[]')
  expect(saved).toHaveLength(1)
  expect(saved[0].title).toBe('song3')

  fireEvent.click(screen.getByRole('tab', { name: /最近爱听/ }))
  expect(screen.getByText('song3')).toBeInTheDocument()
  expect(screen.queryByText('song1')).not.toBeInTheDocument()
})

test('播放模式为单个按钮，按列表循环 → 单曲循环 → 随机播放循环切换', () => {
  const { rerender } = render(<MusicPlayer />)

  expect(screen.queryByRole('button', { name: '随机播放' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: '循环模式' })).not.toBeInTheDocument()
  expect(screen.queryByTestId('play-mode-group')).not.toBeInTheDocument()

  const getModeButton = () => screen.getByTestId('play-mode-button')
  expect(getModeButton()).toHaveAttribute('aria-label', '播放模式：列表循环')
  expect(getModeButton()).toHaveAttribute('data-play-mode', 'repeat-all')
  expect(getModeButton()).toHaveStyle({ color: 'rgb(255, 255, 255)' })

  fireEvent.click(getModeButton())
  expect(mockAudio.repeatMode).toBe('one')
  expect(mockAudio.isShuffleOn).toBe(false)
  rerender(<MusicPlayer />)
  expect(getModeButton()).toHaveAttribute('aria-label', '播放模式：单曲循环')
  expect(getModeButton()).toHaveAttribute('data-play-mode', 'repeat-one')
  expect(getModeButton()).toHaveStyle({ color: 'rgb(255, 255, 255)' })

  fireEvent.click(getModeButton())
  expect(mockAudio.isShuffleOn).toBe(true)
  expect(mockAudio.repeatMode).toBe('all')
  rerender(<MusicPlayer />)
  expect(getModeButton()).toHaveAttribute('aria-label', '播放模式：随机播放')
  expect(getModeButton()).toHaveAttribute('data-play-mode', 'shuffle')
  expect(getModeButton()).toHaveStyle({ color: 'rgb(255, 255, 255)' })

  fireEvent.click(getModeButton())
  expect(mockAudio.isShuffleOn).toBe(false)
  expect(mockAudio.repeatMode).toBe('all')
  rerender(<MusicPlayer />)
  expect(getModeButton()).toHaveAttribute('aria-label', '播放模式：列表循环')
  expect(getModeButton()).toHaveAttribute('data-play-mode', 'repeat-all')
  expect(getModeButton()).toHaveStyle({ color: 'rgb(255, 255, 255)' })
})

test('切到最近爱听时把收藏列表设为播放队列，切回后清空', () => {
  render(<MusicPlayer />)

  fireEvent.click(screen.getAllByLabelText('收藏')[3])
  fireEvent.click(screen.getByRole('tab', { name: /最近爱听/ }))

  const queued = mockAudio.setQueue.mock.calls
    .map(([value]) => value)
    .filter((value) => value !== null)
    .pop()
  expect(queued).toHaveLength(1)
  expect(queued[0].url).toBe('/play/3.mp3')

  fireEvent.click(screen.getByRole('tab', { name: /播放列表/ }))
  expect(mockAudio.setQueue).toHaveBeenLastCalledWith(null)
})

test('固钉只在移动端且存在当前歌曲时显示', () => {
  setMatchMedia(false)
  const { unmount } = render(<MusicPlayer />)
  expect(screen.queryByTestId('scroll-to-current-button')).not.toBeInTheDocument()
  unmount()

  setMatchMedia(true)
  const prevTrack = mockAudio.currentTrack
  try {
    mockAudio.currentTrack = null as any
    const { unmount: unmountNoTrack } = render(<MusicPlayer />)
    expect(screen.queryByTestId('scroll-to-current-button')).not.toBeInTheDocument()
    unmountNoTrack()
  } finally {
    mockAudio.currentTrack = prevTrack
  }

  render(<MusicPlayer />)
  expect(screen.getByTestId('scroll-to-current-button')).toBeInTheDocument()
})

test('移动端点击固钉切回播放列表、清空搜索并滚动到当前歌曲', () => {
  setMatchMedia(true)
  const prevTrack = mockAudio.currentTrack
  const prevIndex = mockAudio.currentTrackIndex
  try {
    mockAudio.currentTrackIndex = 12
    mockAudio.currentTrack = playlist[12]
    render(<MusicPlayer />)

    fireEvent.click(screen.getByRole('tab', { name: /最近爱听/ }))
    fireEvent.change(screen.getByPlaceholderText('搜索歌曲...'), { target: { value: 'song1' } })
    const list = screen.getByTestId('music-track-list')
    Object.defineProperty(list, 'scrollHeight', { configurable: true, value: 1000 })
    Object.defineProperty(list, 'clientHeight', { configurable: true, value: 300 })
    Object.defineProperty(list, 'scrollTop', { configurable: true, writable: true, value: 0 })

    fireEvent.click(screen.getByTestId('scroll-to-current-button'))

    expect(screen.getByRole('tab', { name: /播放列表/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByPlaceholderText('搜索歌曲...')).toHaveValue('')
    // 移动端 rowHeight=37，target = 12*37 - (300-37)/2 = 312.5
    expect(list.scrollTop).toBeCloseTo(312.5)
    expect(within(list).getByText('song12')).toBeInTheDocument()
  } finally {
    mockAudio.currentTrack = prevTrack
    mockAudio.currentTrackIndex = prevIndex
  }
})
