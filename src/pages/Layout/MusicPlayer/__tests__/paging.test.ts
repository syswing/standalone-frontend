import { PAGE_SIZE_DESKTOP, PAGE_SIZE_MOBILE, getPageSize, getTotalPages } from '../paging'

describe('getPageSize', () => {
  test('桌面端每页 10 条', () => {
    expect(getPageSize(false)).toBe(PAGE_SIZE_DESKTOP)
    expect(PAGE_SIZE_DESKTOP).toBe(10)
  })

  test('移动端每页 5 条', () => {
    expect(getPageSize(true)).toBe(PAGE_SIZE_MOBILE)
    expect(PAGE_SIZE_MOBILE).toBe(5)
  })
})

describe('getTotalPages', () => {
  test('按每页条数向上取整', () => {
    expect(getTotalPages(10, 10)).toBe(1)
    expect(getTotalPages(11, 10)).toBe(2)
    expect(getTotalPages(5, 5)).toBe(1)
  })

  test('空列表返回 0 页', () => {
    expect(getTotalPages(0, 10)).toBe(0)
  })
})
