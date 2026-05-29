import React, { useEffect, useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconButton, Box, Typography } from '@mui/material'
import { Close, ZoomIn, ZoomOut, RotateRight, RotateLeft } from '@mui/icons-material'

interface ImageViewerProps {
  src: string
  alt: string
  onClose: () => void
}

export default ({ src, alt, onClose }: ImageViewerProps) => {
  const [scale, setScale] = useState(1)
  const [rotation, setRotation] = useState(0)

  const handleZoomIn = useCallback(() => setScale(s => Math.min(s + 0.5, 5)), [])
  const handleZoomOut = useCallback(() => setScale(s => Math.max(s - 0.5, 0.5)), [])
  const handleRotateRight = useCallback(() => setRotation(r => r + 90), [])
  const handleRotateLeft = useCallback(() => setRotation(r => r - 90), [])
  const handleReset = useCallback(() => { setScale(1); setRotation(0) }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === '=' || e.key === '+') handleZoomIn()
      if (e.key === '-') handleZoomOut()
      if (e.key === 'r') handleRotateRight()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, handleZoomIn, handleZoomOut, handleRotateRight])

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return createPortal(
    <Box
      onClick={onClose}
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        bgcolor: 'rgba(0,0,0,0.85)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        touchAction: 'none',
        cursor: 'zoom-out',
      }}
    >
      <Box
        sx={{
          position: 'fixed',
          top: 16,
          right: 16,
          display: 'flex',
          gap: 0.5,
          zIndex: 1,
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
        }}
        onClick={e => e.stopPropagation()}
      >
        <IconButton size="small" onClick={handleZoomIn} title="放大 (+)" sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}><ZoomIn /></IconButton>
        <IconButton size="small" onClick={handleZoomOut} title="缩小 (-)" sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}><ZoomOut /></IconButton>
        <IconButton size="small" onClick={handleRotateLeft} title="左旋" sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}><RotateLeft /></IconButton>
        <IconButton size="small" onClick={handleRotateRight} title="右旋 (R)" sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}><RotateRight /></IconButton>
        <IconButton size="small" onClick={onClose} title="关闭 (Esc)" sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)', '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}><Close /></IconButton>
      </Box>

      <Box
        sx={{
          position: 'fixed',
          bottom: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1,
        }}
        onClick={e => e.stopPropagation()}
      >
        <Typography
          variant="caption"
          onClick={handleReset}
          sx={{
            color: 'rgba(255,255,255,0.6)',
            cursor: 'pointer',
            userSelect: 'none',
            '&:hover': { color: 'white' },
          }}
        >
          缩放: {Math.round(scale * 100)}% | 旋转: {rotation}° (点击重置)
        </Typography>
      </Box>

      <Box
        onClick={e => e.stopPropagation()}
        component="img"
        src={src}
        alt={alt}
        draggable={false}
        sx={{
          maxWidth: '90%',
          maxHeight: '90%',
          objectFit: 'contain',
          transform: `scale(${scale}) rotate(${rotation}deg)`,
          transition: 'transform 0.25s ease',
          cursor: 'default',
          userSelect: 'none',
          pointerEvents: 'none',
        }}
      />
    </Box>,
    document.body,
  )
}
