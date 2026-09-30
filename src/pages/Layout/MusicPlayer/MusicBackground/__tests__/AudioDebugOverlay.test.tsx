import React from 'react'
import { render, screen, act } from '@testing-library/react'
import AudioDebugOverlay from '../AudioDebugOverlay'

jest.mock('contexts/AudioContext', () => ({
  useAudio: () => ({ audioRef: mockAudioRef }),
}), { virtual: true })

let mockAudioEl: HTMLAudioElement
// Real AudioContext exposes a stable useRef object; the mock must too, otherwise the
// component's `[audioRef]` effect re-runs every render → infinite update loop.
let mockAudioRef: { current: HTMLAudioElement | null }

class MockAudioCtx {
  state = 'running'
  resume = jest.fn(() => Promise.resolve())
  suspend = jest.fn(() => Promise.resolve())
  destination = {}
  onstatechange: any = null
  createMediaElementSource = jest.fn(() => ({ connect: jest.fn() }))
  createAnalyser = jest.fn(() => ({
    fftSize: 512,
    frequencyBinCount: 512,
    connect: jest.fn(),
    getByteFrequencyData: jest.fn((arr: Uint8Array) => arr.fill(255)),
  }))
}

beforeEach(() => {
  mockAudioEl = document.createElement('audio')
  mockAudioRef = { current: mockAudioEl }
  ;(window as any).AudioContext = MockAudioCtx
  delete (window as any).__audioDebug
})

afterEach(() => {
  delete (window as any).AudioContext
  delete (window as any).__audioDebug
})

describe('AudioDebugOverlay', () => {
  test('挂载后暴露 window.__audioDebug，卸载后清除', () => {
    const { unmount } = render(<AudioDebugOverlay />)
    expect((window as any).__audioDebug.ctx).toBeInstanceOf(MockAudioCtx)
    expect((window as any).__audioDebug.audio).toBe(mockAudioEl)

    unmount()
    expect((window as any).__audioDebug).toBeUndefined()
  })

  test('渲染实时快照字段', () => {
    jest.useFakeTimers()
    render(<AudioDebugOverlay />)
    act(() => {
      jest.advanceTimersByTime(300)
    })
    expect(screen.getByTestId('audio-debug-overlay')).toBeInTheDocument()
    expect(screen.getByTestId('dbg-ctx')).toHaveTextContent('running')
    expect(screen.getByTestId('dbg-signal')).toHaveTextContent('YES')
    jest.useRealTimers()
  })

  test('「模拟挂起 3 秒」先 suspend，3 秒后 resume', () => {
    jest.useFakeTimers()
    render(<AudioDebugOverlay />)
    const before = (window as any).__audioDebug.ctx

    act(() => {
      screen.getByTestId('dbg-suspend').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(before.suspend).toHaveBeenCalledTimes(1)

    act(() => {
      jest.advanceTimersByTime(3000)
    })
    expect(before.resume).toHaveBeenCalledTimes(1)
    jest.useRealTimers()
  })

  test('事件流记录 audio.play', () => {
    render(<AudioDebugOverlay />)
    act(() => {
      mockAudioEl.dispatchEvent(new Event('play'))
    })
    expect(screen.getByTestId('dbg-events')).toHaveTextContent('audio.play')
  })
})
