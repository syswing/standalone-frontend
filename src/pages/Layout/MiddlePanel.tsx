import React from 'react'
import { Box, Container, Grid, Card, IconButton, Button, Tooltip, Divider } from '@mui/material'
import { Outlet, Link, useLocation, matchPath } from 'react-router-dom'
import MenuIcon from '@mui/icons-material/Menu'
import TocIcon from '@mui/icons-material/Toc'
import { Brightness4, Brightness7 } from '@mui/icons-material'
import KeyboardTab from '@mui/icons-material/KeyboardTab'
import PlayerControls from './PlayerControls'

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
  isMiddleCollapsed,
  setIsMiddleCollapsed,
}) => {
  const location = useLocation()
  const isMusicRoute = location.pathname === '/music'
  const activeRoutes = routes.filter((r: any) => !r.isDeleted && r.isActive)
  const glassBg = isDarkMode ? 'rgba(0, 0, 0, 0.75)' : 'transparent'
  const navIconSize = isMobile ? 18 : 20

  const themeToggleButton = (
    <Tooltip title={isDarkMode ? '亮色模式' : '暗色模式'}>
      <IconButton
        aria-label={isDarkMode ? '切换到亮色模式' : '切换到暗色模式'}
        onClick={toggleTheme}
        size="small"
        sx={{
          p: 0.5,
          flexShrink: 0,
          color: 'text.primary',
          transition: 'all 0.3s',
          '&:hover': isMobile ? undefined : { transform: 'scale(1.15) rotate(180deg)' },
        }}
      >
        {isDarkMode ? (
          <Brightness7 sx={{ fontSize: navIconSize }} />
        ) : (
          <Brightness4 sx={{ fontSize: navIconSize }} />
        )}
      </IconButton>
    </Tooltip>
  )

  const collapseButton = (
    <Tooltip title={isMiddleCollapsed ? '展开' : '收起'}>
      <IconButton
        aria-label={isMiddleCollapsed ? '展开' : '收起'}
        onClick={() => setIsMiddleCollapsed(!isMiddleCollapsed)}
        size="small"
        sx={{
          p: 0.5,
          flexShrink: 0,
          color: 'text.primary',
          transition: 'all 0.3s',
          '&:hover': isMobile ? undefined : { transform: 'scale(1.15)' },
        }}
      >
        <KeyboardTab
          sx={{
            fontSize: navIconSize,
            transform: isMiddleCollapsed ? 'rotate(0deg)' : 'rotate(180deg)',
            transition: 'transform 0.3s',
          }}
        />
      </IconButton>
    </Tooltip>
  )

  // 移动端：body 滚动，固定毛玻璃背景，sticky 导航条
  if (isMobile) {
    if (widths.middle === '0%') return null

    return (
      <>
        {/* 固定背景 + 毛玻璃遮罩；iOS Safari 的 lvh 不含底部工具栏区域，额外延伸避免底部露出根背景色形成分界线 */}
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            height: 'calc(100lvh + 140px)',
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

        {/* 可滚动内容：音乐页固定视口高度，其余页面自然滚动 */}
        <Box
          sx={{
            position: 'relative',
            zIndex: 1,
            ...(isMusicRoute
              ? {
                  height: 'var(--app-height, 100dvh)',
                  minHeight: 0,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                }
              : { minHeight: '100dvh' }),
          }}
        >
          {/* 移动端顶部导航栏 - sticky，不随内容滚动 */}
          <Box
            data-testid="middle-nav"
            sx={{
              position: 'sticky',
              top: 0,
              zIndex: 1100,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 0.25,
              px: 1,
              height: 48,
              backgroundColor: 'transparent',
              borderBottom: `1px solid ${theme.palette.divider}`,
              backdropFilter: 'blur(8px)',
            }}
          >
            <IconButton
              aria-label="menu"
              onClick={() => setMobileMenuOpen(true)}
              size="small"
              sx={{ p: 0.5, flexShrink: 0, color: '#fff' }}
            >
              <MenuIcon sx={{ fontSize: 20 }} />
            </IconButton>

            <Box sx={{ flex: 1, minWidth: 0, display: 'flex', justifyContent: 'center', px: 0.25 }}>
              <PlayerControls isMobile />
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, flexShrink: 0 }}>
              {currentBlog.tocContent && (
                <IconButton
                  color="secondary"
                  aria-label="toc"
                  onClick={() => setMobileTocOpen(true)}
                  size="small"
                  sx={{ p: 0.5, flexShrink: 0 }}
                >
                  <TocIcon sx={{ fontSize: 20 }} />
                </IconButton>
              )}
              {themeToggleButton}
              {collapseButton}
            </Box>
          </Box>

          {/* 页面内容 */}
          {widths.middle !== '0%' && (
            <Container
              maxWidth={'xl'}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: isMusicRoute
                  ? '8px 10px calc(8px + env(safe-area-inset-bottom))'
                  : '10px',
                ...(isMusicRoute
                  ? { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }
                  : {}),
              }}
            >
              <Grid
                className={isMusicRoute ? undefined : 'pt-2'}
                container
                spacing={isMusicRoute ? 0 : 1}
                sx={isMusicRoute ? { flex: 1, minHeight: 0, height: '100%', width: '100%' } : undefined}
              >
                <Grid
                  item
                  xs={12}
                  sx={isMusicRoute ? { height: '100%', minHeight: 0, display: 'flex' } : undefined}
                >
                  <Card
                    style={{
                      backgroundColor: 'transparent',
                      boxShadow: 'none',
                    }}
                    sx={
                      isMusicRoute
                        ? {
                            width: '100%',
                            height: '100%',
                            minHeight: 0,
                            display: 'flex',
                            flexDirection: 'column',
                            boxSizing: 'border-box',
                          }
                        : undefined
                    }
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
          data-testid="middle-nav"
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
              gap: 1,
              px: 2.5,
              py: 0.75,
              minHeight: 52,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                flex: 1,
                minWidth: 0,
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
                      color: matched ? '#0f172a' : '#fff',
                      bgcolor: matched ? '#fff' : 'transparent',
                      '&:hover': {
                        bgcolor: matched ? 'rgba(255,255,255,0.85)' : 'action.hover',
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

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
              <PlayerControls isMobile={false} />
              <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 0.75 }} />
              {themeToggleButton}
              {collapseButton}
            </Box>
          </Box>
        </Box>

        {/* 滚动内容区域：音乐页固定高度，仅列表内部滚动 */}
        <Box sx={{ flex: 1, minHeight: 0, overflow: isMusicRoute ? 'hidden' : 'auto' }}>
          {widths.middle !== '0%' && (
            <Container
              maxWidth={'xl'}
              style={{
                width: '100%',
                minHeight: isMusicRoute ? 0 : '100%',
                height: isMusicRoute ? '100%' : undefined,
                boxSizing: 'border-box',
                padding: '24px',
                ...(isMusicRoute
                  ? { display: 'flex', flexDirection: 'column', overflow: 'hidden' }
                  : {}),
              }}
            >
              <div
                style={
                  isMusicRoute
                    ? {
                        flex: 1,
                        minHeight: 0,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                      }
                    : undefined
                }
              >
                <Outlet />
              </div>
            </Container>
          )}
        </Box>

      </Box>
    </Box>
  )
}

export default MiddlePanel
