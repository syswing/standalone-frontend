import React from 'react'
import { Box, Grid, Typography, Fab, Drawer } from '@mui/material'
import MarkdownToc from 'pages/Dashboard/Articles/MarkdownToc'
import KeyboardTab from '@mui/icons-material/KeyboardTab'
import { Pause, MusicNote, Brightness4, Brightness7 } from '@mui/icons-material'
import TocIcon from '@mui/icons-material/Toc'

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
  // 移动端目录抽屉
  if (isMobile && currentBlog.tocContent) {
    return (
      <Drawer
        anchor="right"
        open={mobileTocOpen}
        onClose={() => setMobileTocOpen(false)}
        PaperProps={{
          style: {
            width: '80%',
            maxWidth: '300px',
            backgroundColor: theme.palette.background.paper,
          },
        }}
      >
        <Box
          style={{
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

  // 桌面端右侧面板
  if (isMobile) {
    return null
  }

  return (
    <Box
      style={{
        width: widths.right,
        height: '100vh',
        backgroundImage: backgroundImageUrl ? `url(${backgroundImageUrl})` : 'none',
        backgroundSize: isMiddleCollapsed ? 'cover' : '800%',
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
        {isMiddleCollapsed && (
          <>
            {bingPic?.images?.[currentPic] && (
              <Box
                style={{
                  color: 'white',
                  textShadow: isDarkMode ? '1px 1px 2px rgba(0, 0, 0, 0.8)' : 'none',
                  marginBottom: '20px',
                }}
              >
                <Typography variant="h6" style={{ marginBottom: '10px' }}>
                  {bingPic.images[currentPic].title}
                </Typography>
                <Typography variant="body2">{bingPic.images[currentPic].copyright}</Typography>
                <Typography variant="body2">图片素材来自于@bing</Typography>
              </Box>
            )}
          </>
        )}
        {!isMiddleCollapsed && currentBlog.tocContent && (
          <Grid item xs="auto">
            <MarkdownToc />
          </Grid>
        )}
      </Box>

      {/* 音乐播放按钮 */}
      <Fab
        aria-label="music-tab"
        onClick={toggleMusicPlay}
        sx={{
          position: 'absolute',
          bottom: '100px',
          left: '20px',
          zIndex: 2,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          animation: isMusicPlaying ? 'pulse 2s ease-in-out infinite' : 'none',
          '&:hover': {
            transform: isMusicPlaying ? 'scale(1.1) translateY(-2px)' : 'scale(1.1) translateY(-2px)',
            boxShadow: isMusicPlaying ? '0 12px 28px rgba(102, 126, 234, 0.6)' : '0 12px 28px rgba(245, 87, 108, 0.6)',
          },
          '&:active': {
            transform: 'scale(0.95)',
          },
          '@keyframes pulse': {
            '0%, 100%': {
              boxShadow: '0 8px 20px rgba(102, 126, 234, 0.4)',
            },
            '50%': {
              boxShadow: '0 8px 30px rgba(102, 126, 234, 0.7)',
            },
          },
        }}
      >
        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isMusicPlaying ? (
            <>
              <Pause
                fontSize="large"
                sx={{
                  animation: 'fadeIn 0.3s ease-in-out',
                  '@keyframes fadeIn': {
                    from: { opacity: 0, transform: 'scale(0.8)' },
                    to: { opacity: 1, transform: 'scale(1)' },
                  },
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  border: '2px solid rgba(255, 255, 255, 0.5)',
                  animation: 'ripple 1.5s ease-out infinite',
                  '@keyframes ripple': {
                    '0%': {
                      transform: 'scale(1)',
                      opacity: 1,
                    },
                    '100%': {
                      transform: 'scale(1.5)',
                      opacity: 0,
                    },
                  },
                }}              />
            </>
          ) : (
            <MusicNote
              fontSize="large"
              sx={{
                animation: 'fadeIn 0.3s ease-in-out',
                '@keyframes fadeIn': {
                  from: { opacity: 0, transform: 'scale(0.8)' },
                  to: { opacity: 1, transform: 'scale(1)' },
                },
              }}
            />
          )}
        </Box>
      </Fab>

      {/* 主题切换按钮 */}
      <Fab
        aria-label="theme-toggle"
        onClick={toggleTheme}
        sx={{
          position: 'absolute',
          bottom: '180px',
          left: '20px',
          zIndex: 2,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'scale(1.1) translateY(-2px) rotate(180deg)',
            boxShadow: isDarkMode ? '0 12px 28px rgba(255, 193, 7, 0.6)' : '0 12px 28px rgba(63, 81, 181, 0.6)',
          },
          '&:active': {
            transform: 'scale(0.95)',
          },
        }}
      >
        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.3s ease-in-out',
          }}
        >
          {isDarkMode ? (
            <Brightness7
              fontSize="large"
              sx={{
                animation: 'fadeIn 0.3s ease-in-out',
                '@keyframes fadeIn': {
                  from: { opacity: 0, transform: 'scale(0.8)' },
                  to: { opacity: 1, transform: 'scale(1)' },
                },
              }}
            />
          ) : (
            <Brightness4
              fontSize="large"
              sx={{
                animation: 'fadeIn 0.3s ease-in-out',
                '@keyframes fadeIn': {
                  from: { opacity: 0, transform: 'scale(0.8)' },
                  to: { opacity: 1, transform: 'scale(1)' },
                },
              }}
            />
          )}
        </Box>
      </Fab>

      {/* 折叠/展开按钮 */}
      <Fab
        aria-label="collapse-tab"
        onClick={() => setIsMiddleCollapsed(!isMiddleCollapsed)}
        sx={{
          position: 'absolute',
          bottom: '20px',
          left: '20px',
          zIndex: 2,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'scale(1.1) translateY(-2px)',
            boxShadow: '0 12px 28px rgba(76, 175, 80, 0.6)',
          },
          '&:active': {
            transform: 'scale(0.95)',
          },
        }}
      >
        <KeyboardTab
          fontSize="large"
          sx={{
            transform: isMiddleCollapsed ? 'rotate(0deg)' : 'rotate(180deg)',
            transition: 'transform 0.3s ease-in-out',
          }}
        />
      </Fab>
    </Box>
  )
}

export default RightPanel