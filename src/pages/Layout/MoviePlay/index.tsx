import React, { useEffect, useRef } from 'react'
import { Box, Button, Typography, useTheme } from '@mui/material'
import { useLocation, useNavigate } from 'react-router-dom'
import DPlayer from 'dplayer'
import { startHlsWithStartBuffer } from './hlsStart'

const isDev = process.env.NODE_ENV === 'development'

export default function MoviePlay() {
  const theme = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const movie = (location.state as any)?.movie
  // 播放接口为 /Remote/movies/stream：playUrl 开头的 remote 改为大写 Remote，并拼 /api 前缀
  const streamUrl = movie?.playUrl
    ? (isDev ? 'http://localhost:7777/api' : 'https://syswing.icu/api') +
      movie.playUrl.replace(/^\/remote\//, '/Remote/')
    : ''
  const primaryColor = theme.palette.primary.main

  useEffect(() => {
    if (!streamUrl || !containerRef.current) return
    // 先用 hls.js 缓冲 2 个 main 分片再开播，避免启动卡顿
    let session: ReturnType<typeof startHlsWithStartBuffer> | null = null
    const dp = new DPlayer({
      container: containerRef.current,
      autoplay: false,
      video: {
        url: streamUrl,
        type: 'customHls',
        customType: {
          customHls: (video, player) => {
            session = startHlsWithStartBuffer({
              url: streamUrl,
              video,
              onReady: () => player.play(),
            })
          },
        },
      },
      theme: primaryColor,
    })
    return () => {
      session?.cancel()
      session?.hls.destroy()
      dp.destroy()
    }
  }, [streamUrl, primaryColor])

  if (!movie || !streamUrl) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          minHeight: '50vh',
        }}
      >
        <Typography variant="h6" color="text.secondary">
          未获取到播放信息
        </Typography>
        <Button variant="contained" onClick={() => navigate('/movie')}>
          返回电影列表
        </Button>
      </Box>
    )
  }

  return (
    <Box sx={{ px: { xs: 1, sm: 2 }, py: 2 }}>
      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        <Button size="small" onClick={() => navigate(-1)}>
          返回
        </Button>
        <Typography variant="h6" noWrap sx={{ color: 'text.primary' }}>
          {movie.name}
        </Typography>
      </Box>
      <Box sx={{ width: '100%', bgcolor: '#000', borderRadius: 2, overflow: 'hidden' }}>
        <div
          ref={containerRef}
          style={{ width: '100%', aspectRatio: '16 / 9', maxHeight: '70vh' }}
        />
      </Box>
    </Box>
  )
}
