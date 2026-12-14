export const LOCKED_NOTE_TITLE = '这是一个加锁的笔记'

export const isLockedBlog = (blog: any): boolean => !!blog?.locked

export const getBlogTitle = (blog: any): string =>
  isLockedBlog(blog) ? blog.title || LOCKED_NOTE_TITLE : blog?.name || ''
