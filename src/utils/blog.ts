import dayjs from 'dayjs'

/** 文章封面图地址：优先 main_pic_id，其次 tables[2].rows[2] 的图片 id，都没有时回退到随机图服务。 */
export const resolveBlogCover = (blog: any): string => {
  if (blog.main_pic_id) {
    return `/api/picture/getPicById?id=${blog.main_pic_id}`
  }
  if (blog.tables?.[2]?.rows?.[2]) {
    return `/api/picture/getPicById?id=${blog.tables[2].rows[2]}`
  }
  return `https://t.alcy.cc/pc?r=${Math.random()}`
}

/** md 文件没有时间字段，发布日期在第一张表的第一个数据行首列。 */
const getTableDate = (blog: any) => {
  const firstCell = blog.tables?.[0]?.rows?.[0]
  return Array.isArray(firstCell) ? firstCell[0] : firstCell
}

/** 不同接口返回的日期字段名不一致，按优先级取第一个有值的。 */
export const getBlogDate = (blog: any) => {
  return (
    blog.create_time ||
    blog.createdAt ||
    blog.create_at ||
    blog.date ||
    blog.publish_time ||
    getTableDate(blog)
  )
}

/** 把各种形态的日期格式化成 YYYY-MM-DD，解析不出来时返回 null。 */
export const formatBlogDate = (date: any): string | null => {
  if (Array.isArray(date)) {
    return date[0] ?? null
  }
  if (!date) return null
  const d = dayjs(date)
  if (d.isValid()) return d.format('YYYY-MM-DD')
  // 尝试常见格式
  const cleaned = String(date).trim()
  const parsed = dayjs(cleaned, [
    'YYYY-MM-DD',
    'YYYY-M-D',
    'YYYY/MM/DD',
    'YYYY/M/D',
    'YYYY年M月D日',
  ])
  if (parsed.isValid()) return parsed.format('YYYY-MM-DD')
  return null
}

/** 列表排序用：无法解析日期的文章按 0 处理，避免 NaN 让 sort 比较失效。 */
export const getBlogTime = (blog: any): number => {
  const date = formatBlogDate(getBlogDate(blog))
  const time = date ? new Date(date).getTime() : Number.NaN
  return Number.isNaN(time) ? 0 : time
}
