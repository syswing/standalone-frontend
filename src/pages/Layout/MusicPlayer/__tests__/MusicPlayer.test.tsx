import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import MusicPlayer from '../index'

const playlist = Array.from({ length: 12 }, (_, index) => ({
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

beforeEach(() => {
  localStorage.clear()
  setMatchMedia(false)
  mockAudio.setQueue.mockClear()
})

test('桌面端每页展示 10 首', () => {
  render(<MusicPlayer />)
  expect(screen.getByText('song9')).toBeInTheDocument()
  expect(screen.queryByText('song10')).not.toBeInTheDocument()
})

test('点击第 2 页后展示第二页歌曲', () => {
  render(<MusicPlayer />)

  fireEvent.click(screen.getByRole('button', { name: /page 2/i }))

  expect(screen.getByText('song10')).toBeInTheDocument()
  expect(screen.queryByText('song1')).not.toBeInTheDocument()
})

test('移动端每页展示 5 首', () => {
  setMatchMedia(true)
  render(<MusicPlayer />)
  expect(screen.getByText('song4')).toBeInTheDocument()
  expect(screen.queryByText('song5')).not.toBeInTheDocument()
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
