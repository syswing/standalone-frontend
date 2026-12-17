import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { AudioProvider, useAudio } from '../AudioContext'
import action from '../../request/action'

jest.mock('../../request/action', () => ({
  __esModule: true,
  default: jest.fn(),
}))

const mockedAction = action as unknown as jest.Mock

const TRACK = { name: 'song.mp3', duration: 100, coverUrl: '/c.jpg', playUrl: '/p.mp3' }

let setActionHandler: jest.Mock

beforeEach(() => {
  setActionHandler = jest.fn()
  Object.defineProperty(navigator, 'mediaSession', {
    configurable: true,
    value: { metadata: null, playbackState: 'none', setActionHandler },
  })
  ;(window as any).MediaMetadata = class {
    constructor(init: any) {
      Object.assign(this, init)
    }
  }
  mockedAction.mockResolvedValue({ data: [TRACK] })
  window.HTMLMediaElement.prototype.play = jest.fn().mockResolvedValue(undefined)
  window.HTMLMediaElement.prototype.pause = jest.fn()
})

afterEach(() => {
  delete (navigator as any).mediaSession
  delete (window as any).MediaMetadata
})

const Probe = () => null
const renderProvider = () => render(<AudioProvider><Probe /></AudioProvider>)

describe('MediaSession 锁屏控件', () => {
  test('注册 play / pause / previoustrack / nexttrack 四个 handler', () => {
    renderProvider()
    const actions = setActionHandler.mock.calls.map((c) => c[0])
    expect(actions).toEqual(
      expect.arrayContaining(['play', 'pause', 'previoustrack', 'nexttrack']),
    )
  })

  test('曲目加载后写入 metadata（title + 封面，无 artist）', async () => {
    renderProvider()
    await waitFor(() => {
      expect((navigator as any).mediaSession.metadata).not.toBeNull()
    })
    const md = (navigator as any).mediaSession.metadata
    expect(md.title).toBe('song')
    expect(md.artist).toBeUndefined()
    expect(md.artwork).toEqual([
      { src: 'https://syswing.icu/api/c.jpg', sizes: '300x300' },
    ])
  })

  test('没有 navigator.mediaSession 时不抛错', () => {
    delete (navigator as any).mediaSession
    expect(() => renderProvider()).not.toThrow()
  })
})

const QueueProbe: React.FC = () => {
  const { playlist, currentTrack, playTrack, playNext, setQueue } = useAudio()
  return (
    <div>
      <span data-testid="current">{currentTrack?.title ?? ''}</span>
      <span data-testid="count">{playlist.length}</span>
      <button onClick={() => playTrack(0)}>play-first</button>
      <button onClick={playNext}>next</button>
      <button onClick={() => setQueue([{ url: playlist[2].url }, { url: playlist[0].url }])}>
        queue-c-a
      </button>
      <button onClick={() => setQueue(null)}>clear-queue</button>
    </div>
  )
}

const renderQueuePlayer = async () => {
  mockedAction.mockResolvedValue({
    data: [
      { name: 'a.mp3', duration: 1, coverUrl: '', playUrl: '/a.mp3' },
      { name: 'b.mp3', duration: 1, coverUrl: '', playUrl: '/b.mp3' },
      { name: 'c.mp3', duration: 1, coverUrl: '', playUrl: '/c.mp3' },
    ],
  })
  render(<AudioProvider><QueueProbe /></AudioProvider>)
  await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('3'))
}

const MuteProbe: React.FC = () => {
  const { isMuted, toggleMute } = useAudio()
  return <button onClick={toggleMute}>{isMuted ? 'muted' : 'unmuted'}</button>
}

describe('静音状态', () => {
  test('切换静音同步到 audio 元素', async () => {
    const { container } = render(
      <AudioProvider>
        <MuteProbe />
      </AudioProvider>,
    )
    const audio = container.querySelector('audio') as HTMLAudioElement
    expect(audio.muted).toBe(false)

    fireEvent.click(screen.getByText('unmuted'))
    await waitFor(() => expect(audio.muted).toBe(true))
    expect(screen.getByText('muted')).toBeInTheDocument()

    fireEvent.click(screen.getByText('muted'))
    await waitFor(() => expect(audio.muted).toBe(false))
  })
})

describe('播放队列', () => {
  test('设置队列后，下一首按队列顺序播放', async () => {
    await renderQueuePlayer()
    fireEvent.click(screen.getByText('play-first'))
    fireEvent.click(screen.getByText('queue-c-a'))
    fireEvent.click(screen.getByText('next'))

    expect(screen.getByTestId('current')).toHaveTextContent('c')
  })

  test('队列末尾的下一首回绕到队列第一首', async () => {
    await renderQueuePlayer()
    fireEvent.click(screen.getByText('play-first'))
    fireEvent.click(screen.getByText('queue-c-a'))
    fireEvent.click(screen.getByText('next'))
    fireEvent.click(screen.getByText('next'))

    expect(screen.getByTestId('current')).toHaveTextContent('a')
  })

  test('清空队列后恢复按主列表顺序播放', async () => {
    await renderQueuePlayer()
    fireEvent.click(screen.getByText('play-first'))
    fireEvent.click(screen.getByText('queue-c-a'))
    fireEvent.click(screen.getByText('clear-queue'))
    fireEvent.click(screen.getByText('next'))

    expect(screen.getByTestId('current')).toHaveTextContent('b')
  })
})
