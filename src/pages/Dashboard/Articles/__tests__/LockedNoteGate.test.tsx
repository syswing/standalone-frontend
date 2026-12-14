import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import LockedNoteGate from '../LockedNoteGate'

describe('LockedNoteGate', () => {
  test('只保留字母和数字并限制四位', () => {
    render(<LockedNoteGate title="这是一个加锁的笔记" onUnlock={jest.fn()} />)

    const input = screen.getByLabelText('四位密码') as HTMLInputElement
    fireEvent.change(input, { target: { value: 'a1-2b3456' } })

    expect(input.value).toBe('a12b')
  })

  test('英文密码可以直接提交', async () => {
    const onUnlock = jest.fn().mockResolvedValue(undefined)
    render(<LockedNoteGate title="这是一个加锁的笔记" onUnlock={onUnlock} />)

    const input = screen.getByLabelText('四位密码')
    fireEvent.change(input, { target: { value: 'sjbl' } })
    fireEvent.click(screen.getByRole('button', { name: '解锁' }))

    await waitFor(() => expect(onUnlock).toHaveBeenCalledWith('sjbl'))
  })

  test('提交四位密码并把错误显示出来', async () => {
    const onUnlock = jest
      .fn()
      .mockRejectedValue({ response: { data: { message: '密码错误' } } })

    render(<LockedNoteGate title="这是一个加锁的笔记" onUnlock={onUnlock} />)
    const input = screen.getByLabelText('四位密码')
    fireEvent.change(input, { target: { value: '9999' } })
    fireEvent.click(screen.getByRole('button', { name: '解锁' }))

    await waitFor(() => expect(onUnlock).toHaveBeenCalledWith('9999'))
    expect(await screen.findByText('密码错误')).toBeInTheDocument()
  })
})
