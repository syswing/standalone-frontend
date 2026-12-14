import React from 'react'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import action from 'request/action'
import { setBlogMd } from 'store/currentBlog'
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
  useParams: jest.fn(() => ({ articleName: 'hello' })),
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
    // resetMocks 会清空 jest.fn 的实现，每个用例前恢复 useParams 默认值
    ;(jest.requireMock('react-router-dom') as any).useParams.mockReturnValue({
      articleName: 'hello',
    })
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

  test('visitMd 返回 locked 时渲染锁屏而不是正文', async () => {
    ;(action as jest.Mock).mockResolvedValue({
      data: { name: 'hello', title: '这是一个加锁的笔记', locked: true },
    })

    render(<ArticleContent />)

    expect(
      await screen.findByText('这是一篇加锁笔记，请输入四位密码后查看。')
    ).toBeInTheDocument()
    expect(screen.queryByText('正文')).not.toBeInTheDocument()
  })

  test('输入正确密码后渲染正文', async () => {
    const unlockData = {
      name: 'hello',
      title: '这是一个加锁的笔记',
      locked: true,
      content: '# 正文',
    }
    ;(action as jest.Mock).mockImplementation(({ path }: any) => {
      if (path === '/MD/unlockMd') {
        return Promise.resolve({ data: unlockData })
      }
      return Promise.resolve({
        data: { name: 'hello', title: '这是一个加锁的笔记', locked: true },
      })
    })

    render(<ArticleContent />)

    const input = await screen.findByLabelText('四位密码')
    fireEvent.change(input, { target: { value: '1234' } })
    fireEvent.click(screen.getByRole('button', { name: '解锁' }))

    await waitFor(() => {
      expect(screen.getByText('正文')).toBeInTheDocument()
    })
    expect(setBlogMd).toHaveBeenCalledWith(unlockData)
  })

  test('切换文章时清除旧的锁定状态', async () => {
    ;(action as jest.Mock).mockResolvedValue({
      data: { name: 'hello', title: '这是一个加锁的笔记', locked: true },
    })

    const { rerender } = render(<ArticleContent />)
    await screen.findByLabelText('四位密码')

    const paramsMock = (jest.requireMock('react-router-dom') as any).useParams
    paramsMock.mockReturnValue({ articleName: 'other' })
    ;(action as jest.Mock).mockResolvedValue({ data: ARTICLE })

    rerender(<ArticleContent />)

    await waitFor(() => {
      expect(screen.queryByLabelText('四位密码')).not.toBeInTheDocument()
      expect(screen.getByText('正文')).toBeInTheDocument()
    })
  })
})
