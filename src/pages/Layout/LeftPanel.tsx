import React from 'react'
import { Box, Drawer, IconButton, Tooltip } from '@mui/material'
import { Pause, MusicNote, Brightness4, Brightness7, KeyboardTab } from '@mui/icons-material'
import NavBar from './NavBar'
import PanelShader from './PanelShader'

interface LeftPanelProps {
  isMobile: boolean
  isMiddleCollapsed: boolean
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void
  routes: any[]
  backgroundImageUrl: string
  isDarkMode: boolean
  widths: { left: string; middle: string; right: string }
  toggleTheme: () => void
  toggleMusicPlay: () => void
  isMusicPlaying: boolean
  setIsMiddleCollapsed: (collapsed: boolean) => void
}

const LeftPanel: React.FC<LeftPanelProps> = ({
  isMobile,
  isMiddleCollapsed,
  mobileMenuOpen,
  setMobileMenuOpen,
  routes,
  backgroundImageUrl,
  isDarkMode,
  widths,
  toggleTheme,
  toggleMusicPlay,
  isMusicPlaying,
  setIsMiddleCollapsed,
}) => {
  console.log('routes:', routes)
  // 移动端导航抽屉
  if (isMobile) {
    return (
      <Drawer
        anchor="left"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        PaperProps={{
          style: {
            width: '80%',
            maxWidth: '300px',
            backgroundImage: backgroundImageUrl ? `url(${backgroundImageUrl})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          },
        }}
      >
        <Box
          className="glass"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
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
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box sx={{ flex: 1 }}>
            <NavBar routes={routes} />
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              pt: 2,
              borderTop: 1,
              borderColor: 'divider',
            }}
          >
            <Tooltip title={isMusicPlaying ? '暂停音乐' : '播放音乐'}>
              <IconButton onClick={toggleMusicPlay} size="small" sx={{ color: isMusicPlaying ? 'primary.main' : 'text.primary' }}>
                {isMusicPlaying ? <Pause fontSize="small" /> : <MusicNote fontSize="small" />}
              </IconButton>
            </Tooltip>
            <Tooltip title={isDarkMode ? '亮色模式' : '暗色模式'}>
              <IconButton onClick={toggleTheme} size="small" sx={{ color: 'text.primary' }}>
                {isDarkMode ? <Brightness7 fontSize="small" /> : <Brightness4 fontSize="small" />}
              </IconButton>
            </Tooltip>
            <Tooltip title={isMiddleCollapsed ? '展开' : '折叠'}>
              <IconButton onClick={() => { setIsMiddleCollapsed(!isMiddleCollapsed); setMobileMenuOpen(false); }} size="small" sx={{ color: 'text.primary' }}>
                <KeyboardTab fontSize="small" sx={{ transform: isMiddleCollapsed ? 'rotate(0deg)' : 'rotate(180deg)', transition: 'transform 0.3s' }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Drawer>
    )
  }

  // 桌面端左侧面板 - 移除 NavBar，只保留背景装饰
  if (isMiddleCollapsed) {
    return null
  }

  return (
    <Box
      style={{
        width: widths.left,
        height: 'var(--app-height, 100dvh)',
        backgroundImage: backgroundImageUrl ? `url(${backgroundImageUrl})` : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'left center',
        backgroundRepeat: 'no-repeat',
        position: 'relative',
        isolation: 'isolate',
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
          backgroundColor: isDarkMode ? 'rgba(0, 0, 0, 0.5)' : 'rgba(255, 255, 255, 0.4)',
          backdropFilter: 'blur(2px)',
          transition: 'background-color 0.3s ease-in-out',
        }}
      />
      <PanelShader />
    </Box>
  )
}

export default LeftPanel