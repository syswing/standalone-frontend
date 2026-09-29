import { Box, Typography } from '@mui/material'

export interface ArticleCoverBannerProps {
  title: string
  coverUrl: string
  date?: string | null
  visit?: number | string | null
}

// 图片向下淡出到透明，露出背后的毛玻璃面板，因此亮/暗主题都不需要写死颜色
const FADE_MASK = 'linear-gradient(to bottom, #000 0%, #000 30%, transparent 72%)'

const ArticleCoverBanner = ({ title, coverUrl, date, visit }: ArticleCoverBannerProps) => {
  const meta = [date, visit != null ? `${visit} 次浏览` : null].filter(Boolean).join(' · ')

  return (
    <Box
      data-testid="article-cover-banner"
      sx={{
        position: 'relative',
        // 抵消 MiddlePanel 的 Container 内边距，让图片铺到面板边缘。
        // 移动端会被 Card 的 overflow: hidden 裁在 Card 边缘（离面板仅 10px），效果等价。
        mx: '-24px',
        mt: '-24px',
        mb: 2,
        // 图片层是绝对定位，外层高度由内容层决定；不兜底的话内容比图片矮时图片会外溢压到下方 Paper
        minHeight: { xs: 220, sm: 300 },
      }}
    >
      <Box
        data-testid="article-cover-image"
        sx={{
          position: 'absolute',
          inset: '0 0 auto 0',
          height: { xs: 220, sm: 300 },
          backgroundImage: `url(${coverUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundColor: 'action.hover',
          maskImage: FADE_MASK,
        }}
      />
      <Box
        sx={{
          position: 'relative',
          pt: { xs: '165px', sm: '215px' },
          // 三档取值是为了和下方 .markdown-body 的正文左对齐，详见设计文档
          px: { xs: '16px', sm: '24px' },
          '@media (min-width:960px)': { px: '48px' },
        }}
      >
        <Typography variant="h4" component="h1" fontWeight={700}>
          {title}
        </Typography>
        {meta && (
          <Typography variant="caption" color="text.secondary">
            {meta}
          </Typography>
        )}
      </Box>
    </Box>
  )
}

export default ArticleCoverBanner
