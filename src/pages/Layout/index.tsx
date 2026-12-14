import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Box, ThemeProvider, createTheme } from '@mui/material'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import { fetchRoutes } from '../../hooks/useApi'
import useWindowSize from 'hooks/useWindowSize'
import LeftPanel from './LeftPanel'
import MiddlePanel from './MiddlePanel'
import RightPanel from './RightPanel'
import MusicBackground from './MusicPlayer/MusicBackground'
import MeteorShader from './MeteorShader'
import SparkleEffect from './SparkleEffect'
import { useAudio } from 'contexts/AudioContext'
import RotatePrompt from './RotatePrompt'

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

  const location = useLocation()
  const showMusicBackground = location.pathname.startsWith('/music')

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  // 创建主题
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: isDarkMode ? 'dark' : 'light',
          primary: {
            main: isDarkMode ? '#818cf8' : '#6366f1',
            light: isDarkMode ? '#a5b4fc' : '#818cf8',
            dark: isDarkMode ? '#6366f1' : '#4f46e5',
          },
          secondary: {
            main: isDarkMode ? '#f472b6' : '#ec4899',
            light: isDarkMode ? '#f9a8d4' : '#f472b6',
            dark: isDarkMode ? '#ec4899' : '#db2777',
          },
          background: {
            default: isDarkMode ? '#0f172a' : '#fff',
            paper: isDarkMode ? '#1e293b' : '#ffffff',
          },
          divider: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.18)',
          // 亮色模式面板透明，文字统一用白色
          ...(isDarkMode
            ? {}
            : {
                text: {
                  primary: '#ffffff',
                  secondary: 'rgba(255,255,255,0.72)',
                  disabled: 'rgba(255,255,255,0.45)',
                },
              }),
        },
        shape: {
          borderRadius: 12,
        },
        typography: {
          fontFamily: '"Inter", "Roboto", "Noto Sans SC", sans-serif',
        },
        components: {
          MuiCard: {
            styleOverrides: {
              root: {
                boxShadow: isDarkMode
                  ? '0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.2)'
                  : '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)',
              },
            },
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
    // 更新 body 背景色和 Safari 主题色
    const bgColor = isDarkMode ? '#0f172a' : '#ffffff'
    document.body.style.backgroundColor = bgColor
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bgColor)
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
    if (isMiddleCollapsed) {
      return { left: '0%', middle: '0%', right: '100%' }
    }

    if (size.width < 960) {
      return { left: '0%', middle: '100%', right: '0%' }
    }

    if (size.width < 1280) {
      return { left: '0%', middle: '960px', right: '0%' }
    }

    return { left: 'auto', middle: '960px', right: 'auto' }
  }

  const widths = getWidths()
  const isMobile = size.width < 960
  const isTablet = size.width >= 960 && size.width < 1280
  const isDesktop = size.width >= 1280 && !isMiddleCollapsed

  // 移动端：让 body/#root 自然滚动，使 iOS 地址栏能缩回
  useEffect(() => {
    if (isMobile) {
      document.body.style.overflow = 'visible'
      document.documentElement.style.overflow = 'visible'
      const root = document.getElementById('root')
      if (root) {
        root.style.height = 'auto'
        root.style.overflow = 'visible'
      }
      return () => {
        document.body.style.overflow = ''
        document.documentElement.style.overflow = ''
        if (root) {
          root.style.height = ''
          root.style.overflow = ''
        }
      }
    }
  }, [isMobile])

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          width: '100%',
          height: isMobile ? 'auto' : 'var(--app-height, 100dvh)',
          minHeight: isMobile ? '100dvh' : undefined,
          backgroundColor: theme.palette.background.default,
          display: 'flex',
          justifyContent: isTablet ? 'center' : 'flex-start',
          overflow: isMobile ? 'visible' : 'hidden',
        }}
      >
        {/* 随音乐跳动的频谱背景：固定在屏幕底部、横向铺满 */}
        {showMusicBackground && <MusicBackground />}
        {/* 左侧面板 — flex: 1 填满剩余空间 */}
        <Box
          sx={{
            display: isMobile ? 'none' : 'flex',
            flex: isDesktop ? 1 : 'none',
            width: isDesktop ? 'auto' : widths.left,
            minWidth: 0,
          }}
        >
          <LeftPanel
            isMobile={isMobile}
            isMiddleCollapsed={isMiddleCollapsed}
            mobileMenuOpen={mobileMenuOpen}
            setMobileMenuOpen={setMobileMenuOpen}
            routes={routes}
            backgroundImageUrl={backgroundImageUrl}
            isDarkMode={isDarkMode}
            widths={{ ...widths, left: isDesktop ? '100%' : widths.left }}
            toggleTheme={toggleTheme}
            toggleMusicPlay={toggleMusicPlay}
            isMusicPlaying={isMusicPlaying}
            setIsMiddleCollapsed={setIsMiddleCollapsed}
          />
        </Box>

        {/* 中间内容面板 — 固定 960px */}
        <Box
          sx={{
            flex: isMiddleCollapsed ? '0 0 0px' : (isMobile ? 1 : '0 0 auto'),
            width: isDesktop ? '960px' : widths.middle,
            overflow: isMobile ? 'visible' : (isMiddleCollapsed ? 'hidden' : 'visible'),
          }}
        >
          <MiddlePanel
            isMobile={isMobile}
            widths={{ ...widths, middle: isDesktop ? '100%' : widths.middle }}
            isDarkMode={isDarkMode}
            currentBlog={currentBlog}
            setMobileMenuOpen={setMobileMenuOpen}
            setMobileTocOpen={setMobileTocOpen}
            theme={theme}
            routes={routes}
            backgroundImageUrl={backgroundImageUrl}
            toggleTheme={toggleTheme}
            toggleMusicPlay={toggleMusicPlay}
            isMusicPlaying={isMusicPlaying}
            isMiddleCollapsed={isMiddleCollapsed}
            setIsMiddleCollapsed={setIsMiddleCollapsed}
          />
        </Box>

        {/* 右侧面板 — flex: 1 填满剩余空间 */}
        <Box
          sx={{
            display: (isMobile ) && !isMiddleCollapsed ? 'none' : 'flex',
            flex: isDesktop ? 1 : 'none',
            width: isDesktop ? 'auto' : widths.right,
          }}
        >
          <RightPanel
            isMobile={isMobile}
            isMiddleCollapsed={isMiddleCollapsed}
            mobileTocOpen={mobileTocOpen}
            setMobileTocOpen={setMobileTocOpen}
            setIsMiddleCollapsed={setIsMiddleCollapsed}
            isDarkMode={isDarkMode}
            currentBlog={currentBlog}
            bingPic={bingPic}
            currentPic={currentPic}
            backgroundImageUrl={backgroundImageUrl}
            widths={{ ...widths, right: isDesktop ? '100%' : widths.right }}
            theme={theme}
          />
        </Box>

        {/* 暗黑模式桌面端的全屏流星氛围层 */}
        {isDarkMode && !isMobile && !prefersReducedMotion && <MeteorShader />}

        {/* 亮色模式桌面端的节日星尘层 */}
        {!isDarkMode && !isMobile && !prefersReducedMotion && <SparkleEffect />}
      </Box>
      <RotatePrompt />
    </ThemeProvider>
  )
}
