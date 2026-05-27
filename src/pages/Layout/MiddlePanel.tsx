import React from 'react'
import { Box, Container, Grid, Card, IconButton, Button } from '@mui/material'
import { Outlet, Link, useLocation, matchPath } from 'react-router-dom'
import MenuIcon from '@mui/icons-material/Menu'
import TocIcon from '@mui/icons-material/Toc'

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
}) => {
  const location = useLocation()
  const activeRoutes = routes.filter((r: any) => !r.isDeleted && r.isActive)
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
          backgroundColor: isDarkMode ? 'rgba(0, 0, 0, 0.75)' : 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(8px)',
        }}
      />

      {/* 内容区域 */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* 移动端顶部导航栏 - 在滚动区域外层，不随内容滚动 */}
        {isMobile && (
          <Box
            sx={{
              flexShrink: 0,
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
        )}

        {/* 滚动内容区域 */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          {/* 桌面端顶部导航栏 */}
          {!isMobile && (
            <Box
              sx={{
                position: 'sticky',
                top: 0,
                zIndex: 10,
                borderBottom: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`,
                backdropFilter: 'blur(12px)',
              }}
            >
              {/* 导航按钮 */}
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
          )}

          {widths.middle !== '0%' && (
            <Container
              maxWidth={'xl'}
              style={{
                width: '100%',
                minHeight: '100%',
                padding: isMobile ? '10px' : '24px',
              }}
            >
              <Grid className={isMobile ? 'pt-2' : ''} container spacing={1}>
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
      </Box>
    </Box>
  )
}

export default MiddlePanel