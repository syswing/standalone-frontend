import React from 'react'
import { Box, IconButton, Slider, useTheme } from '@mui/material'
import {
  Pause,
  PlayArrow,
  SkipNext,
  SkipPrevious,
  VolumeDown,
  VolumeMute,
  VolumeUp,
} from '@mui/icons-material'
import { useAudio } from 'contexts/AudioContext'

interface PlayerControlsProps {
  isMobile: boolean
}

const PlayerControls: React.FC<PlayerControlsProps> = ({ isMobile }) => {
  const theme = useTheme()
  const {
    isMusicPlaying,
    volume,
    setVolume,
    isMuted,
    setIsMuted,
    toggleMute,
    togglePlay,
    playNext,
    playPrevious,
  } = useAudio()

  const iconColor = theme.palette.mode === 'dark' ? 'white' : theme.palette.text.primary
  const sliderColor = '#fff'
  const buttonSize = isMobile ? 26 : 32
  const playSize = isMobile ? 30 : 36
  const smallIcon = isMobile ? 16 : 18
  const transportIcon = isMobile ? 18 : 22

  const handleVolumeChange = (_event: Event, value: number | number[]) => {
    const nextVolume = value as number
    setVolume(nextVolume)
    setIsMuted(nextVolume === 0)
  }

  const squareButtonSx = {
    p: 0,
    width: buttonSize,
    height: buttonSize,
    flexShrink: 0,
  }

  return (
    <Box
      data-testid="player-controls"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: isMobile ? 0.25 : 0.5,
        minWidth: 0,
        maxWidth: '100%',
      }}
    >
      <IconButton
        aria-label="上一首"
        onClick={playPrevious}
        sx={{ ...squareButtonSx, color: iconColor }}
      >
        <SkipPrevious sx={{ fontSize: transportIcon }} />
      </IconButton>
      <IconButton
        aria-label={isMusicPlaying ? '暂停' : '播放'}
        onClick={togglePlay}
        sx={{
          p: 0,
          width: playSize,
          height: playSize,
          flexShrink: 0,
          backgroundColor: theme.palette.mode === 'dark' ? 'white' : theme.palette.primary.main,
          color: theme.palette.mode === 'dark' ? '#667eea' : 'white',
          '&:hover': {
            backgroundColor: theme.palette.mode === 'dark' ? '#f0f0f0' : theme.palette.primary.dark,
          },
        }}
      >
        {isMusicPlaying ? (
          <Pause sx={{ fontSize: isMobile ? 20 : 24 }} />
        ) : (
          <PlayArrow sx={{ fontSize: isMobile ? 20 : 24 }} />
        )}
      </IconButton>
      <IconButton
        aria-label="下一首"
        onClick={playNext}
        sx={{ ...squareButtonSx, color: iconColor }}
      >
        <SkipNext sx={{ fontSize: transportIcon }} />
      </IconButton>

      <Box
        data-testid="player-volume"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? 0.25 : 0.5,
          minWidth: 0,
          flex: isMobile ? '0 1 auto' : 'none',
        }}
      >
        <IconButton
          aria-label={isMuted ? '取消静音' : '静音'}
          onClick={toggleMute}
          sx={{ ...squareButtonSx, color: iconColor }}
        >
          {isMuted || volume === 0 ? (
            <VolumeMute sx={{ fontSize: smallIcon }} />
          ) : volume < 50 ? (
            <VolumeDown sx={{ fontSize: smallIcon }} />
          ) : (
            <VolumeUp sx={{ fontSize: smallIcon }} />
          )}
        </IconButton>
        <Slider
          value={isMuted ? 0 : volume}
          min={0}
          max={100}
          onChange={handleVolumeChange}
          getAriaLabel={() => '音量'}
          getAriaValueText={(value) => `${value}%`}
          sx={{
            color: sliderColor,
            ...(isMobile
              ? {
                  width: 48,
                  flex: '0 1 48px',
                  minWidth: 30,
                  '&.MuiSlider-root': { padding: '4px 0' },
                }
              : { width: 110 }),
            '& .MuiSlider-thumb': {
              width: isMobile ? 8 : 10,
              height: isMobile ? 8 : 10,
            },
          }}
        />
      </Box>
    </Box>
  )
}

export default PlayerControls
