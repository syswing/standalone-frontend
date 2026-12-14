import React from 'react'
import { render, screen } from '@testing-library/react'
import { ThemeProvider, createTheme } from '@mui/material'
import '@testing-library/jest-dom'
import ArticleCoverBanner from '../ArticleCoverBanner'

const COVER = 'https://example.com/cover.jpg'
const FADE = 'linear-gradient(to bottom, #000 0%, #000 30%, transparent 72%)'

// jsdom 16 的 cssstyle 无法把 gradient 解析进 computed backgroundImage（会得到空串），
// 因此像下面断点测试那样直接收集 CSSOM 的原始 cssText。
const collectCss = (): string => {
  const texts: string[] = []
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList | null = null
    try {
      rules = sheet.cssRules
    } catch {
      continue
    }
    for (const rule of Array.from(rules || [])) {
      texts.push(rule.cssText)
      const media = rule as CSSMediaRule
      if (media.cssRules) {
        for (const inner of Array.from(media.cssRules)) texts.push(inner.cssText)
      }
    }
  }
  return texts.join('\n')
}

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

  // <body> 的 color 在暗色主题下依然是黑色，标题只靠继承会变成深底黑字（实测）
  test('暗色主题下标题取主题前景色，而不是继承 body 的黑色', () => {
    render(
      <ThemeProvider theme={createTheme({ palette: { mode: 'dark' } })}>
        <ArticleCoverBanner title="我的文章" coverUrl={COVER} />
      </ThemeProvider>,
    )

    expect(screen.getByRole('heading', { level: 1 })).toHaveStyle({
      color: 'rgb(255, 255, 255)',
    })
  })

  // 移动端负 margin 会把内容层拉出 Card 之外，导致标题偏离正文、<600px 时还被裁掉
  test('默认断点不给负 margin，头图盒子与容器同宽', () => {
    render(<ArticleCoverBanner title="我的文章" coverUrl={COVER} />)

    const cs = window.getComputedStyle(screen.getByTestId('article-cover-banner'))
    const margins = [cs.marginLeft, cs.marginRight, cs.marginTop].map((v) => parseFloat(v) || 0)

    expect(margins).toEqual([0, 0, 0])
  })

  // 这里只能从 CSSOM 里读：emotion 用 insertRule 写入，<style> 的 textContent 是空的
  test('桌面端断点里保留 -24px 抵消 Container 内边距', () => {
    render(<ArticleCoverBanner title="我的文章" coverUrl={COVER} />)

    const texts: string[] = []
    for (const sheet of Array.from(document.styleSheets)) {
      let rules: CSSRuleList | null = null
      try {
        rules = sheet.cssRules
      } catch {
        continue
      }
      for (const rule of Array.from(rules || [])) {
        texts.push(rule.cssText)
        const media = rule as CSSMediaRule
        if (media.cssRules) {
          for (const inner of Array.from(media.cssRules)) texts.push(inner.cssText)
        }
      }
    }
    const css = texts.join('\n')

    expect(css).toMatch(/960px/)
    expect(css).toMatch(/-24px/)
  })

  // 对齐不再靠两处像素约定，而是「标题和正文在同一个阅读列里」这个结构保证
  test('标题位于阅读列内', () => {
    render(<ArticleCoverBanner title="我的文章" coverUrl={COVER} />)

    expect(screen.getByTestId('reading-column')).toContainElement(
      screen.getByRole('heading', { level: 1 }),
    )
  })

  test('锁定模式显示锁定标记与锁定背景，不请求封面图', () => {
    render(<ArticleCoverBanner title="这是一个加锁的笔记" locked />)

    const image = screen.getByTestId('article-cover-image')
    expect(image).toHaveAttribute('data-locked', 'true')
    expect(collectCss()).toContain('linear-gradient(135deg')
    expect(image.querySelector('svg')).not.toBeNull()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('这是一个加锁的笔记')
    expect(screen.queryByText(/次浏览/)).not.toBeInTheDocument()
  })

  test('非锁定模式仍使用封面图', () => {
    render(<ArticleCoverBanner title="我的文章" coverUrl={COVER} />)

    expect(screen.getByTestId('article-cover-image')).toHaveAttribute('data-locked', 'false')
    expect(screen.getByTestId('article-cover-image')).toHaveStyle({
      backgroundImage: `url(${COVER})`,
    })
  })
})
