import React from 'react'
import { Box, Container, Grid, Card, Fab } from '@mui/material'
import { Outlet } from 'react-router-dom'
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
}

const MiddlePanel: React.FC<MiddlePanelProps> = ({
  isMobile,
  widths,
  isDarkMode,
  currentBlog,
  setMobileMenuOpen,
  setMobileTocOpen,
  theme,
}) => {
  return (
    <Box
      style={{
        width: widths.middle,
        height: 'var(--app-height, 100dvh)',
        backgroundColor: theme.palette.background.default,
        position: 'relative',
        boxShadow:
          widths.middle !== '0%'
            ? isDarkMode
              ? 'inset 15px 0 20px -10px rgba(255, 255, 255, 0.05), inset -15px 0 20px -10px rgba(255, 255, 255, 0.05)'
              : 'inset 15px 0 20px -10px rgba(0, 0, 0, 0.15), inset -15px 0 20px -10px rgba(0, 0, 0, 0.15)'
            : 'none',
        overflow: 'auto',
        transition: 'width 0.3s ease-in-out',
        opacity: widths.middle === '0%' ? 0 : 1,
        visibility: widths.middle === '0%' ? 'hidden' : 'visible',
      }}
    >
      {widths.middle !== '0%' && (
        <Container
          maxWidth={'xl'}
          style={{
            width: '100%',
            minHeight: '100%',
            padding: isMobile ? '10px' : '24px',
          }}
        >
          <Grid className={isMobile ? 'pt-2' : 'pt-5'} container spacing={1}>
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

      {/* 移动端浮动按钮 */}
      {isMobile && (
        <>
          <Fab
            color="primary"
            aria-label="menu"
            onClick={() => setMobileMenuOpen(true)}
            style={{
              position: 'fixed',
              bottom: '20px',
              left: '20px',
              zIndex: 1000,
            }}
          >
            <MenuIcon />
          </Fab>

          {currentBlog.tocContent && (
            <Fab
              color="secondary"
              aria-label="toc"
              onClick={() => setMobileTocOpen(true)}
              style={{
                position: 'fixed',
                bottom: '20px',
                right: '20px',
                zIndex: 1000,
              }}
            >
              <TocIcon />
            </Fab>
          )}
        </>
      )}
    </Box>
  )
}

export default MiddlePanel