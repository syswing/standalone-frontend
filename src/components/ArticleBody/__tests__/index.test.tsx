import React from 'react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import ArticleBody from '../index'

const headingIds = () =>
  Array.from(document.querySelectorAll('.article-body h1')).map((h) => (h as HTMLElement).id)

describe('ArticleBody', () => {
  test('markdown 渲染进 .article-body 容器', () => {
    render(<ArticleBody content={'# 标题\n\n正文段落'} />)

    const body = document.querySelector('.article-body')
    expect(body).not.toBeNull()
    expect(headingIds()).toEqual(['标题'])
    expect(body!.textContent).toContain('正文段落')
  })

  test('正文外层是阅读列', () => {
    render(<ArticleBody content={'正文'} />)

    expect(screen.getByTestId('reading-column')).toContainElement(
      document.querySelector('.article-body'),
    )
  })

  // 组件卸载再挂载等于「同一篇文章渲染两次」，守 slugger.reset() 那个坑
  test('反复渲染同一篇文章，标题 id 不漂移', () => {
    const content = '# 甲\n\n# 甲'

    const { unmount } = render(<ArticleBody content={content} />)
    expect(headingIds()).toEqual(['甲', '甲-1'])
    unmount()

    render(<ArticleBody content={content} />)
    expect(headingIds()).toEqual(['甲', '甲-1'])
  })
})

// 桥的另一端在 articleBody.css 的 var(--ab-*)。这条约定只有字符串名相连，
// 任何一侧改名都不会报错、只会静默失效 —— 这组用例是它的守卫。
describe('ArticleBody 的 --ab-* 变量桥', () => {
  const renderInMode = (mode: 'light' | 'dark') => {
    const theme = createTheme({ palette: { mode } })
    render(
      <ThemeProvider theme={theme}>
        <ArticleBody content={'正文'} />
      </ThemeProvider>,
    )
    return theme
  }

  const readVar = (name: string) =>
    getComputedStyle(document.querySelector('.article-body') as HTMLElement)
      .getPropertyValue(name)
      .trim()

  // jsdom 对 rgba 里的空格是否保留不稳定，比对前统一去掉空白
  const norm = (s: string) => s.replace(/\s+/g, '')

  test('亮色下正文元素带上 --ab-* 变量，且主题色取自 theme', () => {
    const theme = renderInMode('light')

    expect(readVar('--ab-text')).not.toBe('')
    expect(readVar('--ab-link')).not.toBe('')
    expect(norm(readVar('--ab-text'))).toBe(norm(theme.palette.text.primary))
    expect(norm(readVar('--ab-link'))).toBe(norm(theme.palette.primary.main))
    expect(norm(readVar('--ab-code-bg'))).toBe(norm('rgba(0,0,0,0.045)'))
    expect(readVar('--ab-token-keyword')).toBe('#cf222e')
  })

  test('暗色下变量换成暗色那套', () => {
    renderInMode('dark')

    expect(norm(readVar('--ab-code-bg'))).toBe(norm('rgba(255,255,255,0.07)'))
    expect(readVar('--ab-token-keyword')).toBe('#ff7b72')
    expect(readVar('--ab-token-string')).toBe('#a5d6ff')
  })
})
