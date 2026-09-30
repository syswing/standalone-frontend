import React from 'react'
import { Box } from '@mui/material'

export interface ReadingColumnProps {
  children: React.ReactNode
}

// 只负责列宽与横向内边距，刻意不碰纵向间距：
// 头图有自己的 pt，正文自己的 py 由 ArticleBody 加，这样两边能共用它而不互相牵制。
// px 两档（16/24）与 MUI sm(600) 断点重合，复现原来 ArticleContent 里
// `size.width > 600 ? 24 : 16` 的横向内边距。
const ReadingColumn = ({ children }: ReadingColumnProps) => (
  <Box
    data-testid="reading-column"
    sx={{ width: '100%', maxWidth: 720, mx: 'auto', px: { xs: 2, sm: 3 } }}
  >
    {children}
  </Box>
)

export default ReadingColumn
