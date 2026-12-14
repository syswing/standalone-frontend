import React from 'react'
import { Box, Container, Grid, Card, IconButton, Button, Tooltip } from '@mui/material'
import { Outlet, Link, useLocation, matchPath } from 'react-router-dom'
import MenuIcon from '@mui/icons-material/Menu'
import TocIcon from '@mui/icons-material/Toc'
import { Pause, MusicNote, Brightness4, Brightness7 } from '@mui/icons-material'
import KeyboardTab from '@mui/icons-material/KeyboardTab'

interface MiddlePanelProps {
  isMobile: boolean
  widths: { left: string; middle: string; right: string }
  isDarkMode: boolean
  currentBlog: any
  setMobileMenuOpen: (open: boolean) => void
  setMobileTocOpen: (open: boolean) => void
  theme: any
  routes: any[]
  backgroundImageUrl: string
  toggleTheme: () => void
  toggleMusicPlay: () => void
  isMusicPlaying: boolean
  isMiddleCollapsed: boolean
  setIsMiddleCollapsed: (collapsed: boolean) => void
}

const MiddlePanel: React.FC<MiddlePanelProps> = ({
  isMobile,
  widths,
  isDarkMode,
  currentBlog,
  setMobileMenuOpen,
  setMobileTocOpen,
  theme,
  routes,
  backgroundImageUrl,
  toggleTheme,
  toggleMusicPlay,
  isMusicPlaying,
  isMiddleCollapsed,
  setIsMiddleCollapsed,
}) => {
  const location = useLocation()
  const activeRoutes = routes.filter((r: any) => !r.isDeleted && r.isActive)
  const glassBg = isDarkMode ? 'rgba(0, 0, 0, 0.75)' : 'transparent'

  // 移动端：body 滚动，固定毛玻璃背景，sticky 导航条
  if (isMobile) {
    if (widths.middle === '0%') return null

    return (
      <>
        {/* 固定背景 + 毛玻璃遮罩 */}
        <Box
          sx={{
            position: 'fixed',
            inset: 0,
            zIndex: 0,
            backgroundImage: backgroundImageUrl ? `url(${backgroundImageUrl})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              backgroundColor: glassBg,
              backdropFilter: 'blur(8px)',
            }}
          />
        </Box>

        {/* 可滚动内容 */}
        <Box
          sx={{
            position: 'relative',
            zIndex: 1,
            minHeight: '100dvh',
          }}
        >
          {/* 移动端顶部导航栏 - sticky，不随内容滚动 */}
          <Box
            sx={{
              position: 'sticky',
              top: 0,
              zIndex: 1100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 1.5,
              height: 48,
              backgroundColor: 'transparent',
              borderBottom: `1px solid ${theme.palette.divider}`,
              backdropFilter: 'blur(8px)',
            }}
          >
            <IconButton
              color="primary"
              aria-label="menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <MenuIcon />
            </IconButton>

            {currentBlog.tocContent && (
              <IconButton
                color="secondary"
                aria-label="toc"
                onClick={() => setMobileTocOpen(true)}
              >
                <TocIcon />
              </IconButton>
            )}
          </Box>

          {/* 页面内容 */}
          {widths.middle !== '0%' && (
            <Container
              maxWidth={'xl'}
              style={{
                width: '100%',
                padding: '10px',
              }}
            >
              <Grid className="pt-2" container spacing={1}>
                <Grid item xs={12}>
                  <Card
                    style={{
                      backgroundColor: 'transparent',
                      boxShadow: 'none',
                    }}
                  >
                    <Outlet />
                  </Card>
                </Grid>
              </Grid>
            </Container>
          )}
        </Box>
      </>
    )
  }

  // 桌面端：保持三栏布局内部滚动
  return (
    <Box
      sx={{
        width: widths.middle,
        height: 'var(--app-height, 100dvh)',
        position: 'relative',
        backgroundImage: backgroundImageUrl ? `url(${backgroundImageUrl})` : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        transition: 'width 0.3s ease-in-out',
        opacity: widths.middle === '0%' ? 0 : 1,
        visibility: widths.middle === '0%' ? 'hidden' : 'visible',
        boxShadow:
          widths.middle !== '0%'
            ? isDarkMode
              ? 'inset 15px 0 20px -10px rgba(255, 255, 255, 0.05), inset -15px 0 20px -10px rgba(255, 255, 255, 0.05)'
              : 'inset 15px 0 20px -10px rgba(0, 0, 0, 0.15), inset -15px 0 20px -10px rgba(0, 0, 0, 0.15)'
            : 'none',
      }}
    >
      {/* 毛玻璃遮罩 */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundColor: glassBg,
          backdropFilter: 'blur(8px)',
        }}
      />

      {/* 内容区域（flex column，导航在滚动容器外面） */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* 桌面端顶部导航栏 - sticky */}
        <Box
          sx={{
            flexShrink: 0,
            borderBottom: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.15)'}`,
            backdropFilter: 'blur(12px)',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <Box
            sx={{
              position: 'relative',
              zIndex: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              px: 2.5,
              py: 1,
              overflowX: 'auto',
              '&::-webkit-scrollbar': { height: 0 },
            }}
          >
            {activeRoutes.map((route: any) => {
              const matched = !!matchPath({ path: route.path, end: false }, location.pathname)
              return (
                <Button
                  key={route.id}
                  component={Link}
                  to={route.path}
                  disableRipple
                  sx={{
                    minWidth: 'auto',
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 2,
                    fontSize: '0.8125rem',
                    fontWeight: matched ? 600 : 400,
                    color: matched ? '#fff' : 'text.primary',
                    bgcolor: matched ? 'primary.main' : 'transparent',
                    '&:hover': {
                      bgcolor: matched ? 'primary.dark' : 'action.hover',
                    },
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s',
                  }}
                >
                  {route.title || route.name}
                </Button>
              )
            })}
          </Box>
        </Box>

        {/* 滚动内容区域 */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          {widths.middle !== '0%' && (
            <Container
              maxWidth={'xl'}
              style={{
                width: '100%',
                minHeight: '100%',
                padding: '24px',
              }}
            >
              <div>
                <Outlet />
              </div>
            </Container>
          )}
        </Box>

        {/* 桌面端底部控制栏 */}
        <Box
          sx={{
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            px: 2,
            py: 1,
            borderTop: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.15)'}`,
            backdropFilter: 'blur(12px)',
          }}
        >
          <Tooltip title={isMusicPlaying ? '暂停音乐' : '播放音乐'} placement="top">
            <IconButton
              onClick={toggleMusicPlay}
              size="small"
              sx={{
                color: isMusicPlaying ? 'primary.main' : 'text.primary',
                transition: 'all 0.3s',
                '&:hover': { transform: 'scale(1.15)' },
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
                '&:hover': { transform: 'scale(1.15) rotate(180deg)' },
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
                '&:hover': { transform: 'scale(1.15)' },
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
    </Box>
  )
}

export default MiddlePanel
