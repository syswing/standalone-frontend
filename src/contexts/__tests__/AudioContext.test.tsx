import React from 'react'
import { render, waitFor } from '@testing-library/react'
import { AudioProvider } from '../AudioContext'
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
