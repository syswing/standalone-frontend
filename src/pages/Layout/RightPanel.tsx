import React, { lazy, Suspense } from 'react'
import { Pause, MusicNote, Brightness4, Brightness7 } from '@mui/icons-material'
import KeyboardTab from '@mui/icons-material/KeyboardTab'
import { Box, Grid, Typography, IconButton, Drawer, Tooltip } from '@mui/material'
import Calendar from 'components/Calendar'
import About from 'pages/Dashboard/About'

const MarkdownToc = lazy(() => import('pages/Dashboard/Articles/MarkdownToc'))

interface RightPanelProps {
  isMobile: boolean
  isMiddleCollapsed: boolean
  mobileTocOpen: boolean
  setMobileTocOpen: (open: boolean) => void
  setIsMiddleCollapsed: (collapsed: boolean) => void
  toggleTheme: () => void
  toggleMusicPlay: () => void
  isMusicPlaying: boolean
  isDarkMode: boolean
  currentBlog: any
  bingPic: any
  currentPic: number
  backgroundImageUrl: string
  widths: { left: string; middle: string; right: string }
  theme: any
}

const RightPanel: React.FC<RightPanelProps> = ({
  isMobile,
  isMiddleCollapsed,
  mobileTocOpen,
  setMobileTocOpen,
  setIsMiddleCollapsed,
  toggleTheme,
  toggleMusicPlay,
  isMusicPlaying,
  isDarkMode,
  currentBlog,
  bingPic,
  currentPic,
  backgroundImageUrl,
  widths,
  theme,
}) => {
  console.log('RightPanel', currentBlog)
  // 移动端目录抽屉（非折叠模式）
  if (isMobile && !isMiddleCollapsed && currentBlog?.tocContent) {
    return (
      <Drawer
        anchor="right"
        open={mobileTocOpen}
        onClose={() => setMobileTocOpen(false)}
        PaperProps={{
          style: {
            width: '80%',
            maxWidth: '300px',
            background: 'transparent',
          },
        }}
      >
        <Box
          className="glass"
          style={{
            position: 'absolute',
            inset: 0,
            backdropFilter: 'blur(8px)',
          }}
        />
        <Box
          style={{
            position: 'relative',
            zIndex: 1,
            padding: '20px',
            height: '100%',
            overflowY: 'auto',
          }}
        >
          <MarkdownToc />
        </Box>
      </Drawer>
    )
  }

  // 桌面端右侧面板（移动端折叠时也显示）
  if (isMobile && !isMiddleCollapsed) {
    return null
  }

  return (
    <Box
      style={{
        width: widths.right,
        height: 'var(--app-height, 100dvh)',
        backgroundImage: backgroundImageUrl ? `url(${backgroundImageUrl})` : 'none',
        backgroundSize: 'cover',
        backgroundPosition: isMiddleCollapsed ? 'center' : 'right center',
        backgroundRepeat: 'no-repeat',
        position: 'relative',
        transition: 'width 0.3s ease-in-out, background-size 0.3s ease-in-out, background-position 0.3s ease-in-out',
      }}
    >
      <Box
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: isMiddleCollapsed
            ? isDarkMode
              ? 'rgba(0, 0, 0, 0.3)'
              : 'rgba(0, 0, 0, 0.3)'
            : isDarkMode
              ? 'rgba(0, 0, 0, 0.75)'
              : 'rgba(255, 255, 255, 0.85)',
          backdropFilter: isMiddleCollapsed ? 'none' : 'blur(2px)',
          transition: 'background-color 0.3s ease-in-out',
        }}
      />
      <Box
        className="primary-scrollbar"
        style={{
          position: 'relative',
          zIndex: 1,
          padding: '20px',
          height: '100%',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {isMiddleCollapsed && bingPic?.images?.[currentPic] && <About bingPic={bingPic}/>}
        {!isMiddleCollapsed && currentBlog?.tocContent && (
          <Box style={{ flex: 1 }}>
            <Suspense fallback={<div style={{ textAlign: 'center', padding: 16 }}>加载中...</div>}>
              <MarkdownToc />
            </Suspense>
          </Box>
        )}
      </Box>
      {/* <Calendar /> */}
      {/* 底部控制栏 替代之前的悬浮按钮 */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
          px: 2,
          py: 1.5,
          background: isDarkMode
            ? 'linear-gradient(transparent, rgba(0,0,0,0.6))'
            : 'linear-gradient(transparent, rgba(255,255,255,0.6))',
          backdropFilter: 'blur(8px)',
        }}
      >
        <Tooltip title={isMusicPlaying ? '暂停音乐' : '播放音乐'} placement="top">
          <IconButton
            onClick={toggleMusicPlay}
            size="small"
            sx={{
              color: isMusicPlaying ? 'primary.main' : 'text.primary',
              transition: 'all 0.3s',
              '&:hover': {
                transform: 'scale(1.15)',
              },
            }}
          >
            {isMusicPlaying ? <Pause fontSize="small" /> : <MusicNote fontSize="small" />}
          </IconButton>
        </Tooltip>

        <Tooltip title={isDarkMode ? '亮色模式' : '暗色模式'} placement="top">
          <IconButton
            onClick={toggleTheme}
            size="small"
            sx={{
              color: 'text.primary',
              transition: 'all 0.3s',
              '&:hover': {
                transform: 'scale(1.15) rotate(180deg)',
              },
            }}
          >
            {isDarkMode ? <Brightness7 fontSize="small" /> : <Brightness4 fontSize="small" />}
          </IconButton>
        </Tooltip>

        <Tooltip title={isMiddleCollapsed ? '展开' : '折叠'} placement="top">
          <IconButton
            onClick={() => setIsMiddleCollapsed(!isMiddleCollapsed)}
            size="small"
            sx={{
              color: 'text.primary',
              transition: 'all 0.3s',
              '&:hover': {
                transform: 'scale(1.15)',
              },
            }}
          >
            <KeyboardTab
              fontSize="small"
              sx={{
                transform: isMiddleCollapsed ? 'rotate(0deg)' : 'rotate(180deg)',
                transition: 'transform 0.3s',
              }}
            />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  )
}

export default RightPanel
