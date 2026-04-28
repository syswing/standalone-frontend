import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Box, ThemeProvider, createTheme } from '@mui/material'
import { useDispatch, useSelector } from 'react-redux'
import { fetchRoutes } from '../../hooks/useApi'
import useWindowSize from 'hooks/useWindowSize'
import LeftPanel from './LeftPanel'
import MiddlePanel from './MiddlePanel'
import RightPanel from './RightPanel'
import { useAudio } from 'contexts/AudioContext'

export default function Layout() {
  const dispatch = useDispatch()
  const size = useWindowSize()

  // Redux state - 添加默认值和可选链
  const routes = useSelector((state: any) => state.routesReducer?.routes || [])
  const currentBlog = useSelector((state: any) => state.currentBlogReducer.currentBlog || {})
  const bingPic = useSelector((state: any) => state.bingPicSliceReducer?.bingPic || null)

  const currentPic = useSelector((state: any) => state.bingPicSliceReducer?.current || 0)
  const bingUrl = useSelector((state: any) => state.bingPicSliceReducer?.bingUrl || '')

  // Local state
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme')
    return savedTheme === 'dark'
  })
  const [isMiddleCollapsed, setIsMiddleCollapsed] = useState(false)
  const [showMusicPlayer, setShowMusicPlayer] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileTocOpen, setMobileTocOpen] = useState(false)

  // 使用 AudioContext
  const { audioRef, isMusicPlaying } = useAudio()

  // 创建主题
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: isDarkMode ? 'dark' : 'light',
          primary: {
            main: isDarkMode ? '#90caf9' : '#1976d2',
          },
          secondary: {
            main: isDarkMode ? '#f48fb1' : '#dc004e',
          },
          background: {
            default: isDarkMode ? '#121212' : '#ebebeb',
            paper: isDarkMode ? '#1e1e1e' : '#ffffff',
          },
        },
      }),
    [isDarkMode],
  )

  useEffect(() => {
    fetchRoutes(dispatch)
  }, [dispatch])

  // 保存主题设置到 localStorage
  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light')
    // 更新 body 背景色
    document.body.style.backgroundColor = isDarkMode ? '#121212' : '#ebebeb'
  }, [isDarkMode])

  // 切换主题 
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode)
  }

  // 控制音频播放/暂停
  const toggleMusicPlay = () => {
    const audio = audioRef.current
    if (!audio) {
      console.error('Audio element not found')
      return
    }

    console.log('togglePlay', audioRef, 'isMusicPlaying:', isMusicPlaying)

    if (isMusicPlaying) {
      audio.pause()
    } else {
      audio.play().catch((error) => {
        console.error('播放失败:', error)
      })
    }
    setShowMusicPlayer(!showMusicPlayer)
  }

  // 获取背景图片URL
  const backgroundImageUrl = bingPic?.images?.[currentPic]?.url ? `${bingUrl}${bingPic.images[currentPic].url}` : ''

  // 计算宽度
  const getWidths = () => {
    if (size.width <= 600) {
      return { left: '0%', middle: '100%', right: '0%' }
    }

    if (isMiddleCollapsed) {
      return { left: '0%', middle: '0%', right: '100%' }
    }

    return { left: '25%', middle: '50%', right: '25%' }
  }

  const widths = getWidths()
  const isMobile = size.width <= 600

  return (
    <ThemeProvider theme={theme}>
      <Box
        style={{
          overflow: 'auto',
          width: '100%',
          height: 'var(--app-height, 100dvh)',
          backgroundColor: theme.palette.background.default,
          display: 'flex',
        }}
      >
        {/* 左侧面板 */}
        <LeftPanel
          isMobile={isMobile}
          isMiddleCollapsed={isMiddleCollapsed}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          routes={routes}
          backgroundImageUrl={backgroundImageUrl}
          isDarkMode={isDarkMode}
          widths={widths}
        />

        {/* 中间内容区域 */}

        <MiddlePanel
          isMobile={isMobile}
          widths={widths}
          isDarkMode={isDarkMode}
          currentBlog={currentBlog}
          setMobileMenuOpen={setMobileMenuOpen}
          setMobileTocOpen={setMobileTocOpen}
          theme={theme}
        />

        {/* 右侧面板 */}
        <RightPanel
          isMobile={isMobile}
          isMiddleCollapsed={isMiddleCollapsed}
          mobileTocOpen={mobileTocOpen}
          setMobileTocOpen={setMobileTocOpen}
          setIsMiddleCollapsed={setIsMiddleCollapsed}
          toggleTheme={toggleTheme}
          toggleMusicPlay={toggleMusicPlay}
          isMusicPlaying={isMusicPlaying}
          isDarkMode={isDarkMode}
          currentBlog={currentBlog}
          bingPic={bingPic}
          currentPic={currentPic}
          backgroundImageUrl={backgroundImageUrl}
          widths={widths}
          theme={theme}
        />
      </Box>
    </ThemeProvider>
  )
}
