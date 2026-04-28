import React from 'react'
import { Box, Drawer } from '@mui/material'
import NavBar from './NavBar'

interface LeftPanelProps {
  isMobile: boolean
  isMiddleCollapsed: boolean
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void
  routes: any[]
  backgroundImageUrl: string
  isDarkMode: boolean
  widths: { left: string; middle: string; right: string }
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
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: isDarkMode ? 'rgba(0, 0, 0, 0.85)' : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(5px)',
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
          <NavBar routes={routes} />
        </Box>
      </Drawer>
    )
  }

  // 桌面端左侧面板
  if (isMiddleCollapsed) {
    return null
  }

  return (
    <Box
      style={{
        width: widths.left,
        height: 'var(--app-height, 100dvh)',
        backgroundImage: backgroundImageUrl ? `url(${backgroundImageUrl})` : 'none',
        backgroundSize: '800%',
        backgroundPosition: 'left center',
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
          backgroundColor: isDarkMode ? 'rgba(0, 0, 0, 0.75)' : 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(2px)',
          transition: 'background-color 0.3s ease-in-out',
        }}
      />
      <Box
        className="gradient-scrollbar"
        style={{
          position: 'relative',
          zIndex: 1,
          padding: '20px',
          height: '100%',
          overflowY: 'auto',
        }}
      >
        <NavBar routes={routes} />
      </Box>
    </Box>
  )
}

export default LeftPanel