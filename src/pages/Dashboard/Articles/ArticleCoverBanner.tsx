import React from 'react'
import { Box, Typography } from '@mui/material'
import LockIcon from '@mui/icons-material/Lock'
import ReadingColumn from '../../../components/ReadingColumn'

export interface ArticleCoverBannerProps {
  title: string
  coverUrl?: string
  locked?: boolean
  date?: string | null
  visit?: number | string | null
}

// 图片向下淡出到透明，露出背后的毛玻璃面板，因此亮/暗主题都不需要写死颜色
const FADE_MASK = 'linear-gradient(to bottom, #000 0%, #000 30%, transparent 72%)'

const ArticleCoverBanner = ({ title, coverUrl, locked, date, visit }: ArticleCoverBannerProps) => {
  const meta = [date, visit != null ? `${visit} 次浏览` : null].filter(Boolean).join(' · ')

  return (
    <Box
      data-testid="article-cover-banner"
      sx={{
        position: 'relative',
        mb: 2,
        // 只有桌面端才抵消 MiddlePanel 的 Container 内边距（24px），让图片铺到面板边缘。
        // 移动端 Container 只有 10px 且外层 Card 带 overflow: hidden：负 margin 不会把内容层
        // 拉回 Card 边缘，只会让标题偏离正文（<600px 时标题左侧还会被 Card 裁掉）；
        // 保持 0 时头图盒子恰好等于 Card，图片自然铺满。
        '@media (min-width:960px)': { mx: '-24px', mt: '-24px' },
        // 图片层是绝对定位，外层高度由内容层决定；不兜底的话内容比图片矮时图片会外溢压到下方 Paper
        minHeight: { xs: 220, sm: 300 },
      }}
    >
      <Box
        data-testid="article-cover-image"
        data-locked={locked ? 'true' : 'false'}
        sx={{
          position: 'absolute',
          inset: '0 0 auto 0',
          height: { xs: 220, sm: 300 },
          ...(locked
            ? {
                background:
                  'linear-gradient(135deg, #263238 0%, #455a64 55%, #607d8b 100%)',
              }
            : {
                backgroundImage: coverUrl ? `url(${coverUrl})` : undefined,
                backgroundColor: 'action.hover',
              }),
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          maskImage: FADE_MASK,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {locked && <LockIcon sx={{ fontSize: 56, color: 'rgba(255,255,255,0.75)' }} />}
      </Box>
      <ReadingColumn>
        <Box sx={{ position: 'relative', pt: { xs: '165px', sm: '215px' } }}>
          {/* 必须显式给 text.primary：<body> 的 color 在暗色主题下仍是黑色，
              只靠继承会让标题变成深底黑字 */}
          <Typography variant="h4" component="h1" fontWeight={700} color="text.primary">
            {title}
          </Typography>
          {meta && (
            <Typography variant="caption" color="text.secondary">
              {meta}
            </Typography>
          )}
        </Box>
      </ReadingColumn>
    </Box>
  )
}

export default ArticleCoverBanner
