import React, { lazy, Suspense } from 'react'
import { Box, Grid, Typography, Drawer, Button } from '@mui/material'
import KeyboardTab from '@mui/icons-material/KeyboardTab'
import Calendar from 'components/Calendar'
import About from 'pages/Dashboard/About'
import PanelShader from './PanelShader'

const MarkdownToc = lazy(() => import('pages/Dashboard/Articles/MarkdownToc'))

interface RightPanelProps {
  isMobile: boolean
  isMiddleCollapsed: boolean
  mobileTocOpen: boolean
  setMobileTocOpen: (open: boolean) => void
  setIsMiddleCollapsed: (collapsed: boolean) => void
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
          backgroundColor: isMiddleCollapsed
            ? 'rgba(0, 0, 0, 0.3)'
            : isDarkMode
              ? 'rgba(0, 0, 0, 0.5)'
              : 'rgba(255, 255, 255, 0.4)',
          backdropFilter: isMiddleCollapsed ? 'none' : 'blur(2px)',
          transition: 'background-color 0.3s ease-in-out',
        }}
      />
      <PanelShader />
      <Box
        className="primary-scrollbar"
        style={{
          position: 'relative',
          zIndex: 2,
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

      {/* 折叠态时在底部显示展开按钮 */}
      {isMiddleCollapsed && (
        <Button
          variant="outlined"
          onClick={() => setIsMiddleCollapsed(false)}
          startIcon={<KeyboardTab sx={{ transform: 'rotate(180deg)' }} />}
          fullWidth
          sx={{
            position: 'absolute',
            bottom: 12,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 3,
            width: 'auto',
            minWidth: 120,
            borderRadius: 2,
            textTransform: 'none',
            backdropFilter: 'blur(12px)',
            borderColor: isDarkMode ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.15)',
            color: 'text.primary',
            bgcolor: isDarkMode ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.6)',
            '&:hover': {
              borderColor: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.3)',
              bgcolor: isDarkMode ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.8)',
            },
          }}
        >
          返回
        </Button>
      )}
    </Box>
  )
}

export default RightPanel
