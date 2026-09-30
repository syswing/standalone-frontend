import React from 'react'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import ReadingColumn from '../index'

// 从 CSSOM 里读：emotion 用 insertRule 写入，<style> 的 textContent 是空的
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

describe('ReadingColumn', () => {
  test('渲染 children 并暴露 reading-column 测试锚点', () => {
    render(
      <ReadingColumn>
        <span>内容</span>
      </ReadingColumn>,
    )

    expect(screen.getByTestId('reading-column')).toContainElement(screen.getByText('内容'))
  })

  test('最大宽度 720px、占满可用宽度', () => {
    render(
      <ReadingColumn>
        <span>内容</span>
      </ReadingColumn>,
    )

    const css = collectCssText()
    expect(css).toMatch(/max-width:\s*720px/)
    expect(css).toMatch(/width:\s*100%/)
  })
})
