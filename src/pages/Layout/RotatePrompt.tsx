import React, { useEffect, useState } from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import { ScreenRotation } from '@mui/icons-material'

const QUERY = '(orientation: landscape) and (pointer: coarse) and (max-width: 1024px)'

const RotatePrompt: React.FC = () => {
  const theme = useTheme()
  const [isLandscapePhone, setIsLandscapePhone] = useState(
    () => window.matchMedia(QUERY).matches,
  )

  useEffect(() => {
    const mql = window.matchMedia(QUERY)
    const handleChange = (e: MediaQueryListEvent) => setIsLandscapePhone(e.matches)
    mql.addEventListener('change', handleChange)
    return () => mql.removeEventListener('change', handleChange)
  }, [])

  if (!isLandscapePhone) return null

  return (
    <Box
      data-testid="rotate-prompt"
      role="alert"
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        backgroundColor: theme.palette.background.default,
        color: theme.palette.text.primary,
      }}
    >
      <ScreenRotation
        sx={{
          fontSize: 88,
          color: 'primary.main',
          animation: 'rotate-hint 2s ease-in-out infinite',
        }}
      />
      <Typography variant="h6">请将手机旋转至竖屏</Typography>
      <Typography variant="body2" color="text.secondary">
        竖屏浏览体验更佳
      </Typography>
      <style>{`@keyframes rotate-hint { 0%, 100% { transform: rotate(-90deg); } 50% { transform: rotate(90deg); } }`}</style>
    </Box>
  )
}

export default RotatePrompt
