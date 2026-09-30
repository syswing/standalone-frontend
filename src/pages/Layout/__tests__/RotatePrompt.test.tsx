import React from 'react'
import { render, screen, act } from '@testing-library/react'
import { ThemeProvider, createTheme } from '@mui/material'
import RotatePrompt from '../RotatePrompt'

const QUERY = '(orientation: landscape) and (pointer: coarse) and (max-width: 1024px)'

let mockMatches = false
let changeHandler: ((e: MediaQueryListEvent) => void) | null = null
let removeListenerMock: jest.Mock

beforeEach(() => {
  changeHandler = null
  removeListenerMock = jest.fn()
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: mockMatches,
    media: query,
    addEventListener: jest.fn((_type: string, cb: (e: MediaQueryListEvent) => void) => {
      changeHandler = cb
    }),
    removeEventListener: removeListenerMock,
  })) as unknown as typeof window.matchMedia
})

const renderPrompt = () =>
  render(
    <ThemeProvider theme={createTheme()}>
      <RotatePrompt />
    </ThemeProvider>,
  )

describe('RotatePrompt', () => {
  test('手机横屏时显示全屏提示', () => {
    mockMatches = true
    renderPrompt()

    expect(screen.getByTestId('rotate-prompt')).toBeInTheDocument()
    expect(screen.getByText('请将手机旋转至竖屏')).toBeInTheDocument()
    expect(screen.getByTestId('rotate-prompt')).toHaveAttribute('role', 'alert')
    expect(screen.getByText('竖屏浏览体验更佳')).toBeInTheDocument()
    expect(window.matchMedia).toHaveBeenCalledWith(QUERY)
  })

  test('桌面 / 非横屏时不显示', () => {
    mockMatches = false
    renderPrompt()

    expect(screen.queryByTestId('rotate-prompt')).not.toBeInTheDocument()
  })

  test('旋转为横屏时遮罩出现，转回竖屏消失', () => {
    mockMatches = false
    renderPrompt()
    expect(screen.queryByTestId('rotate-prompt')).not.toBeInTheDocument()

    act(() => {
      changeHandler?.({ matches: true } as MediaQueryListEvent)
    })
    expect(screen.getByTestId('rotate-prompt')).toBeInTheDocument()

    act(() => {
      changeHandler?.({ matches: false } as MediaQueryListEvent)
    })
    expect(screen.queryByTestId('rotate-prompt')).not.toBeInTheDocument()
  })

  test('卸载时移除监听器', () => {
    mockMatches = true
    const { unmount } = renderPrompt()

    unmount()

    expect(removeListenerMock).toHaveBeenCalled()
  })
})
