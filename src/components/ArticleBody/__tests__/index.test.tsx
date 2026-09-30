import React from 'react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import ArticleBody from '../index'
import fs from 'fs'
import path from 'path'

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

  // 从 CSSOM 里读 emotion 注入的规则文本（<style>.textContent 是空的）
  const collectCssText = (): string => {
    const texts: string[] = []
    for (const sheet of Array.from(document.styleSheets)) {
      let rules: CSSRuleList | null = null
      try {
        rules = sheet.cssRules
      } catch {
        continue
      }
      for (const rule of Array.from(rules || [])) texts.push(rule.cssText)
    }
    return texts.join('\n')
  }

  // 上面的用例读的是「元素上有没有这个变量」，证明不了 CSS 有没有 var() 去消费它：
  // CSS 侧单方面改名时那些断言照样绿。这条改成双向夹逼 —— 发出来的名字集合
  // 必须与被 articleBody.css 消费的名字集合完全相同，任一侧改名都会红。
  test('发出来的 --ab-* 名字与 articleBody.css 消费的名字一一对应', () => {
    renderInMode('light')

    const emitted = Array.from(
      new Set(
        (collectCssText().match(/--ab-[a-z-]+(?=\s*:)/g) || []).map((s) =>
          s.replace(/[\s:]+$/, ''),
        ),
      ),
    ).sort()

    const cssText = fs.readFileSync(
      path.join(__dirname, '..', 'articleBody.css'),
      'utf8',
    )
    const consumed = Array.from(
      new Set(
        (cssText.match(/var\(--ab-[a-z-]+\)/g) || []).map((s) =>
          s.replace(/^var\(/, '').replace(/\)$/, ''),
        ),
      ),
    ).sort()

    // 先确认真的抓到了东西，否则「两个空集相等」会假绿
    expect(emitted.length).toBeGreaterThan(0)
    expect(emitted).toEqual(consumed)
  })
})
