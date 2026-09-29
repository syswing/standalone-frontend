import { resolveBlogCover, getBlogDate, formatBlogDate } from '../blog'

describe('resolveBlogCover', () => {
  test('优先用 main_pic_id', () => {
    expect(resolveBlogCover({ main_pic_id: 7 })).toBe('/api/picture/getPicById?id=7')
  })

  test('main_pic_id 优先于 tables 里的图片 id', () => {
    const blog = { main_pic_id: 7, tables: [null, null, { rows: [null, null, 13] }] }
    expect(resolveBlogCover(blog)).toBe('/api/picture/getPicById?id=7')
  })

  test('没有 main_pic_id 时退回 tables[2].rows[2]', () => {
    const blog = { tables: [null, null, { rows: [null, null, 13] }] }
    expect(resolveBlogCover(blog)).toBe('/api/picture/getPicById?id=13')
  })

  test('两者都没有时回退到随机图服务', () => {
    expect(resolveBlogCover({})).toMatch(/^https:\/\/t\.alcy\.cc\/pc\?r=/)
  })
})

describe('getBlogDate', () => {
  test('按优先级取第一个有值的日期字段', () => {
    expect(getBlogDate({ create_at: '2026-09-28', date: '2020-01-01' })).toBe('2026-09-28')
  })

  test('字段都缺失时退回 tables[0].rows[0]', () => {
    expect(getBlogDate({ tables: [{ rows: ['2026-09-28'] }] })).toBe('2026-09-28')
  })

  test('全都没有时返回 undefined', () => {
    expect(getBlogDate({})).toBeUndefined()
  })
})

describe('formatBlogDate', () => {
  // 原实现在数组分支返回 date[0]（空数组时是 undefined），这里统一成 null
  test('数组日期取首项', () => {
    expect(formatBlogDate(['2026-09-28'])).toBe('2026-09-28')
  })

  test('空数组返回 null', () => {
    expect(formatBlogDate([])).toBeNull()
  })

  test('ISO 字符串格式化为 YYYY-MM-DD', () => {
    expect(formatBlogDate('2026-09-28T10:00:00.000Z')).toBe('2026-09-28')
  })

  test('斜杠与单位数月份也能解析', () => {
    expect(formatBlogDate('2026/9/28')).toBe('2026-09-28')
    expect(formatBlogDate('2026-9-28')).toBe('2026-09-28')
  })

  test('空值返回 null', () => {
    expect(formatBlogDate(null)).toBeNull()
    expect(formatBlogDate(undefined)).toBeNull()
    expect(formatBlogDate('')).toBeNull()
  })

  test('完全无法解析的字符串返回 null', () => {
    expect(formatBlogDate('不是日期')).toBeNull()
  })

  // 既有行为：dayjs 的格式数组需要 customParseFormat 插件，项目没装，
  // 所以「尝试常见格式」那句是死代码，中文日期解析不出来。这里按实际行为固定。
  test('中文日期当前解析不出（既有行为，非本次引入）', () => {
    expect(formatBlogDate('2026年9月28日')).toBeNull()
  })
})
