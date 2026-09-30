import React from 'react'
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
