import { LOCKED_NOTE_TITLE, getBlogTitle, isLockedBlog } from '../articleDisplay'

describe('articleDisplay', () => {
  test('普通笔记标题取 name', () => {
    expect(getBlogTitle({ name: '普通文章' })).toBe('普通文章')
    expect(isLockedBlog({ name: '普通文章' })).toBe(false)
  })

  test('加锁笔记使用固定标题', () => {
    expect(getBlogTitle({ name: 'locked-abc', locked: true, title: LOCKED_NOTE_TITLE })).toBe(
      LOCKED_NOTE_TITLE
    )
    expect(isLockedBlog({ locked: true })).toBe(true)
  })

  test('加锁笔记缺少 title 时回退固定文案', () => {
    expect(getBlogTitle({ name: 'locked-abc', locked: true })).toBe(LOCKED_NOTE_TITLE)
  })
})
