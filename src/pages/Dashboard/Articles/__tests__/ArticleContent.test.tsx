import React from 'react'
import { render, screen, waitFor, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import action from 'request/action'
import ArticleContent from '../ArticleContent'

jest.mock('store/currentBlog', () => ({ setBlogMd: jest.fn() }), { virtual: true })
jest.mock('components/DeepseekChat', () => () => null, { virtual: true })
jest.mock('components/ImageViewer', () => () => null, { virtual: true })
jest.mock('request/action', () => ({ __esModule: true, default: jest.fn() }), { virtual: true })

jest.mock('react-redux', () => ({
  useDispatch: () => jest.fn(),
  useSelector: () => undefined,
}))

jest.mock('react-router-dom', () => ({
  useParams: () => ({ articleName: 'hello' }),
  useNavigate: () => jest.fn(),
}))

const ARTICLE = {
  name: '我的文章',
  content: '# 正文',
  visit: 42,
  create_at: '2026-09-28',
}

describe('ArticleContent 头图', () => {
  beforeEach(() => {
    ;(action as jest.Mock).mockResolvedValue({ data: ARTICLE })
  })

  test('加载完成后渲染头图，标题与 meta 正确', async () => {
    render(<ArticleContent />)

    const banner = await screen.findByTestId('article-cover-banner')
    // 必须限定在头图内：正文 markdown 以 `#` 开头时也会产出一个 <h1>，全局查会命中两个
    expect(within(banner).getByRole('heading', { level: 1 })).toHaveTextContent('我的文章')
    expect(screen.getByText('2026-09-28 · 42 次浏览')).toBeInTheDocument()
  })

  test('加载中不渲染头图', () => {
    render(<ArticleContent />)

    expect(screen.queryByTestId('article-cover-banner')).not.toBeInTheDocument()
  })

  test('请求失败时不渲染头图，显示错误提示', async () => {
    ;(action as jest.Mock).mockRejectedValue(new Error('boom'))
    render(<ArticleContent />)

    await waitFor(() => {
      expect(screen.getByText('加载文章时出错，请稍后重试')).toBeInTheDocument()
    })
    expect(screen.queryByTestId('article-cover-banner')).not.toBeInTheDocument()
  })

  test('不渲染头图时正文照常渲染', async () => {
    render(<ArticleContent />)

    await waitFor(() => {
      expect(screen.getByText('正文')).toBeInTheDocument()
    })
  })

  // 回归守卫：卡面（Paper elevation=4）是这次要拆掉的东西，不能偷偷回来
  test('加载完成后 document 里不再有 MuiPaper', async () => {
    render(<ArticleContent />)

    await screen.findByTestId('article-cover-banner')
    expect(document.querySelector('.MuiPaper-root')).toBeNull()
  })
})
