import React from 'react'
import { render, screen } from '@testing-library/react'
import LoadingFallback from '../index'

describe('LoadingFallback', () => {
  it('渲染带无障碍标签的居中 spinner', () => {
    render(<LoadingFallback />)
    const status = screen.getByRole('status', { name: '页面加载中' })
    expect(status).toHaveClass('app-loading')
    expect(status.querySelector('.app-loading-spinner')).not.toBeNull()
  })
})
