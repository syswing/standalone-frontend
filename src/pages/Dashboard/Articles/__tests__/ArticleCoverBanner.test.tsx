import React from 'react'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import ArticleCoverBanner from '../ArticleCoverBanner'

const COVER = 'https://example.com/cover.jpg'
const FADE = 'linear-gradient(to bottom, #000 0%, #000 30%, transparent 72%)'

describe('ArticleCoverBanner', () => {
  test('标题渲染为一级标题', () => {
    render(<ArticleCoverBanner title="我的文章" coverUrl={COVER} />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('我的文章')
  })

  test('封面图地址写进图片层的 background-image', () => {
    render(<ArticleCoverBanner title="我的文章" coverUrl={COVER} />)

    expect(screen.getByTestId('article-cover-image')).toHaveStyle({
      backgroundImage: `url(${COVER})`,
    })
  })

  test('图片层带向下淡出的 mask', () => {
    render(<ArticleCoverBanner title="我的文章" coverUrl={COVER} />)

    expect(screen.getByTestId('article-cover-image')).toHaveStyle({ maskImage: FADE })
  })

  test('同时给出日期和浏览量时渲染 meta 行', () => {
    render(
      <ArticleCoverBanner title="我的文章" coverUrl={COVER} date="2026-09-28" visit={42} />,
    )

    expect(screen.getByText('2026-09-28 · 42 次浏览')).toBeInTheDocument()
  })

  test('只有日期时不渲染浏览量', () => {
    render(<ArticleCoverBanner title="我的文章" coverUrl={COVER} date="2026-09-28" />)

    expect(screen.getByText('2026-09-28')).toBeInTheDocument()
  })

  test('日期和浏览量都缺省时不渲染 meta 行', () => {
    render(<ArticleCoverBanner title="我的文章" coverUrl={COVER} />)

    expect(screen.queryByText(/次浏览/)).not.toBeInTheDocument()
  })
})
