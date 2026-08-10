import { useEffect, useRef, useState } from 'react'
import type { MouseEventHandler, ReactNode } from 'react'
import { Box } from '@mui/material'
import type { SxProps, Theme } from '@mui/material'
import { useInViewport } from 'ahooks'

interface LazyBackgroundProps {
  src: string
  sx?: SxProps<Theme>
  onClick?: MouseEventHandler<HTMLDivElement>
  children?: ReactNode
  /** 覆盖占位层的背景样式（如暗色模式调整底色） */
  placeholderSx?: SxProps<Theme>
  /** 提前进入视口加载的距离，默认 200px */
  rootMargin?: string
  threshold?: number | number[]
}

/**
 * 背景图懒加载组件：进入（或接近）视口时才发起图片请求，
 * 加载完成后淡入，失败则保持占位不挂起。
 */
const LazyBackground = ({
  src,
  sx,
  onClick,
  children,
  placeholderSx,
  rootMargin = '200px',
  threshold = 0,
}: LazyBackgroundProps) => {
  const boxRef = useRef<HTMLDivElement>(null)
  const [inViewport] = useInViewport(boxRef, { rootMargin, threshold })

  // 已成功加载的 URL；null 表示尚未加载
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!inViewport || !src || loadedSrc === src) return
    let cancelled = false
    const img = new Image()
    img.onload = () => {
      if (cancelled) return
      setFailed(false)
      setLoadedSrc(src)
    }
    img.onerror = () => {
      if (!cancelled) setFailed(true)
    }
    img.src = src
    return () => {
      cancelled = true
    }
  }, [inViewport, src, loadedSrc])

  const showImage = !!loadedSrc && !failed

  return (
    <Box
      ref={boxRef}
      onClick={onClick}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        ...sx,
      }}
    >
      {/* 占位层 */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundColor: (theme: Theme) =>
            theme.palette.mode === 'dark'
              ? 'rgba(255,255,255,0.08)'
              : 'rgba(0,0,0,0.08)',
          ...placeholderSx,
        }}
      />
      {/* 图片层 */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundImage: showImage ? `url(${loadedSrc})` : undefined,
          opacity: showImage ? 1 : 0,
          transition: 'opacity 0.4s ease-in',
        }}
      />
      {children}
    </Box>
  )
}

export default LazyBackground
