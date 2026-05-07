import React, { useState, useEffect, useCallback } from 'react'
import {
  Box,
  Typography,
  Paper,
  IconButton,
  Slider,
  Stack,
  Card,
  CardMedia,
  List,
  ListItemButton,
  Divider,
  Grid,
  styled,
  CircularProgress,
  Pagination,
  useTheme,
  TextField,
  InputAdornment,
} from '@mui/material'
import {
  PlayArrow,
  Pause,
  SkipNext,
  SkipPrevious,
  VolumeUp,
  VolumeDown,
  VolumeMute,
  Shuffle,
  Repeat,
  RepeatOne,
  LibraryMusic,
  Search as SearchIcon,
} from '@mui/icons-material'
import { useAudio } from 'contexts/AudioContext'

interface Track {
  id: number
  title: string
  duration: number
  cover: string
  url: string
}

const PlayerContainer = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: theme.spacing(2),
  background: 'transparent',
  color: theme.palette.mode === 'dark' ? 'white' : theme.palette.text.primary,
}))

const DefaultCover: React.FC = () => {
  const theme = useTheme()
  return <Box
    sx={{
      width: '100%',
      paddingTop: '100%',
      borderRadius: '12px',
      background: 'rgba(0,0,0,0.2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    }}
  >
    <LibraryMusic
      sx={{
        fontSize: '40%',
        color: theme.palette.mode === 'dark' ? 'white' : theme.palette.text.primary,
        opacity: 0.5,
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '50%',
        height: '50%',
      }}
    />
  </Box>
}

const CoverImage: React.FC<{ src?: string }> = ({ src }) => {
  const [error, setError] = useState(false)

  useEffect(() => {
    setError(false)
  }, [src])

  if (error || !src) {
    return <DefaultCover />
  }

  return (
    <CardMedia
      component="img"
      image={src}
      onError={() => setError(true)}
      loading="lazy"
      sx={{
        width: '100%',
        height: 'auto',
        aspectRatio: '1 / 1',
        objectFit: 'cover',
        borderRadius: '12px',
        boxShadow: '0 8px 16px rgba(0,0,0,0.3)',
      }}
    />
  )
}

const PlaylistItem = styled(ListItemButton)(({ theme }) => ({
  borderRadius: theme.spacing(1),
  marginBottom: theme.spacing(1),
  '&:hover': {
    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.04)',
  },
  '&.Mui-selected': {
    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.08)',
    '&:hover': {
      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.25)' : 'rgba(0, 0, 0, 0.12)',
    },
  },
}))

const ITEMS_PER_PAGE = 8 // 每页显示10首歌

const MusicPlayer: React.FC = () => {
  const theme = useTheme() // 添加这一行
  const {
    audioRef,
    isMusicPlaying,
    playlist,
    currentTrack,
    currentTrackIndex,
    volume,
    setVolume,
    isPlaylistLoading,
    playTrack,
    togglePlay,
    playNext,
    playPrevious,
    repeatMode,
    setRepeatMode,
    isShuffleOn,
    setIsShuffleOn,
  } = useAudio()



  // 本地状态（仅UI相关）
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isMuted, setIsMuted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [searchText, setSearchText] = useState('')

  // 根据搜索词过滤播放列表
  const filteredPlaylist = React.useMemo(() => {
    if (!searchText.trim()) return playlist
    const lowerSearch = searchText.toLowerCase()
    return playlist.filter((track) =>
      track.title.toLowerCase().includes(lowerSearch)
    )
  }, [playlist, searchText])

  // 计算分页（基于过滤后的列表）
  const totalPages = Math.ceil(filteredPlaylist.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const currentPagePlaylist = filteredPlaylist.slice(startIndex, endIndex)

  // 搜索时重置到第一页
  useEffect(() => {
    setCurrentPage(1)
  }, [searchText])

  // 格式化时间
  const formatTime = (time: number): string => {
    if (!time || isNaN(time)) return '0:00'
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  // 切换重复模式
  const toggleRepeatMode = () => {
    setRepeatMode((prev) => {
      if (prev === 'off') return 'all'
      if (prev === 'all') return 'one'
      return 'off'
    })
  }

  // 切换随机播放
  const toggleShuffle = () => {
    setIsShuffleOn((prev) => !prev)
  }

  // 处理进度条变化（实时更新UI）
  const handleProgressChange = (_: Event, value: number | number[]) => {
    const newTime = value as number
    setCurrentTime(newTime)
  }

  // 处理进度条变化完成（用户释放滑块时更新音频）
  const handleProgressChangeCommitted = (_: Event | React.SyntheticEvent, value: number | number[]) => {
    const newTime = value as number
    if (audioRef.current) {
      audioRef.current.currentTime = newTime
    }
  }

  // 处理音量变化
  const handleVolumeChange = (_: Event, value: number | number[]) => {
    const newVolume = value as number
    setVolume(newVolume)
    if (audioRef.current) {
      audioRef.current.volume = newVolume / 100
    }
    if (newVolume === 0) {
      setIsMuted(true)
    } else {
      setIsMuted(false)
    }
  }

  // 切换静音
  const toggleMute = () => {
    setIsMuted((prev) => !prev)
    if (audioRef.current) {
      audioRef.current.muted = !isMuted
    }
  }

  // 处理分页变化
  const handlePageChange = (_: React.ChangeEvent<unknown>, page: number) => {
    setCurrentPage(page)
  }

  // 当选中的歌曲改变时，自动跳转到对应页面
  useEffect(() => {
    const pageOfCurrentTrack = Math.floor(currentTrackIndex / ITEMS_PER_PAGE) + 1
    if (pageOfCurrentTrack !== currentPage) {
      setCurrentPage(pageOfCurrentTrack)
    }
  }, [currentTrackIndex])

  // 音频事件监听（仅监听UI相关的事件）
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateTime = () => {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime)
      }
    }
    const updateDuration = () => {
      if (audioRef.current?.duration && !isNaN(audioRef.current.duration)) {
        setDuration(audioRef.current.duration)
      }
    }

    const handleCanPlay = () => setIsLoading(false)
    const handleWaiting = () => setIsLoading(true)
    const handleError = () => setIsLoading(false)
    const handleEnded = () => {
      // 歌曲自然结束，由 AudioContext 处理下一曲
      setCurrentTime(0)
    }

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)
    audio.addEventListener('canplay', handleCanPlay)
    audio.addEventListener('waiting', handleWaiting)
    audio.addEventListener('error', handleError)
    audio.addEventListener('ended', handleEnded)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
      audio.removeEventListener('canplay', handleCanPlay)
      audio.removeEventListener('waiting', handleWaiting)
      audio.removeEventListener('error', handleError)
      audio.removeEventListener('ended', handleEnded)
    }
  }, [audioRef, currentTrack])

  // 如果播放列表正在加载或为空，显示加载状态
  if (isPlaylistLoading) {
    return (
      <Box
        sx={{
          p: 3,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
        }}
      >
        <Typography variant="h6">加载播放列表中...</Typography>
      </Box>
    )
  }

  if (!playlist.length) {
    return (
      <Box
        sx={{
          p: 3,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
        }}
      >
        <Typography variant="h6">暂无音乐</Typography>
      </Box>
    )
  }

    const iconColor = theme.palette.mode === 'dark' ? 'white' : theme.palette.text.primary

  return (
    <PlayerContainer>
      <Grid
        container
        spacing={3}
      >
        {/* 左侧封面和控制 */}
        <Grid
          item
          xs={12}
          md={4}
        >
          <Card sx={{ height: '100%', backgroundColor: 'transparent', boxShadow: 'none' }}>
            <CoverImage src={currentTrack?.cover} />
          </Card>
        </Grid>

        {/* 右侧播放控制 */}
        <Grid
          item
          xs={12}
          md={8}
        >
          <Box sx={{ mb: 3 }}>
            <Typography
              variant="h5"
              component="h2"
              gutterBottom
            >
              {currentTrack?.title}
            </Typography>
          </Box>

          {/* 进度条 */}
          <Box sx={{ mb: 2, px: 1 }}>
            <Slider
              value={currentTime}
              min={0}
              max={duration || 100}
              onChange={handleProgressChange}
              onChangeCommitted={handleProgressChangeCommitted}
              sx={{
                color: theme.palette.mode === 'dark' ? '#fff' : theme.palette.primary.main,
                '& .MuiSlider-thumb': {
                  width: 12,
                  height: 12,
                },
              }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="caption">{formatTime(currentTime)}</Typography>
              <Typography variant="caption">{formatTime(duration)}</Typography>
            </Box>
          </Box>

          {/* 控制按钮 */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
            <IconButton
              onClick={toggleShuffle}
              sx={{ color: isShuffleOn ? theme.palette.primary.main : iconColor }}
            >
              <Shuffle sx={{ fontSize: 20 }} />
            </IconButton>
            <IconButton
              onClick={playPrevious}
              sx={{ color: iconColor }}
            >
              <SkipPrevious sx={{ fontSize: 30 }} />
            </IconButton>
            <IconButton
              onClick={togglePlay}
              disabled={isLoading}
              sx={{
                backgroundColor: theme.palette.mode === 'dark' ? 'white' : theme.palette.primary.main,
                color: theme.palette.mode === 'dark' ? '#667eea' : 'white',
                '&:hover': {
                  backgroundColor: theme.palette.mode === 'dark' ? '#f0f0f0' : theme.palette.primary.dark,
                },
                width: 50,
                height: 50,
              }}
            >
              {isLoading ? (
                <CircularProgress size={24} sx={{ color: 'inherit' }} />
              ) : isMusicPlaying ? (
                <Pause sx={{ fontSize: 30 }} />
              ) : (
                <PlayArrow sx={{ fontSize: 30 }} />
              )}
            </IconButton>
            <IconButton
              onClick={playNext}
              sx={{ color: iconColor }}
            >
              <SkipNext sx={{ fontSize: 30 }} />
            </IconButton>
            <IconButton
              onClick={toggleRepeatMode}
              sx={{ color: repeatMode !== 'off' ? theme.palette.primary.main : iconColor }}
            >
              {repeatMode === 'one' ? (
                <RepeatOne sx={{ fontSize: 20 }} />
              ) : (
                <Repeat sx={{ fontSize: 20 }} />
              )}
            </IconButton>
          </Box>

          {/* 音量控制 */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 1 }}>
            <IconButton
              onClick={toggleMute}
              size="small"
              sx={{ color: iconColor }}
            >
              {isMuted || volume === 0 ? (
                <VolumeMute sx={{ fontSize: 20 }} />
              ) : volume < 50 ? (
                <VolumeDown sx={{ fontSize: 20 }} />
              ) : (
                <VolumeUp sx={{ fontSize: 20 }} />
              )}
            </IconButton>
            <Slider
              value={isMuted ? 0 : volume}
              min={0}
              max={100}
              onChange={handleVolumeChange}
              sx={{
                color: theme.palette.mode === 'dark' ? '#fff' : theme.palette.primary.main,
                maxWidth: 200,
                '& .MuiSlider-thumb': {
                  width: 12,
                  height: 12,
                },
              }}
            />
          </Box>
        </Grid>

        {/* 播放列表 */}
        <Grid
          item
          xs={12}
        >
          <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.2)' }} />

          {/* 搜索框 */}
          <TextField
            fullWidth
            size="small"
            placeholder="搜索歌曲..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            variant="outlined"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: iconColor, opacity: 0.7 }} />
                </InputAdornment>
              ),
            }}
            sx={{
              mb: 2,
              '& .MuiOutlinedInput-root': {
                borderRadius: '24px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: iconColor,
                '& fieldset': {
                  borderColor: 'rgba(255, 255, 255, 0.2)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(255, 255, 255, 0.4)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: theme.palette.primary.main,
                },
              },
              '& .MuiInputBase-input::placeholder': {
                color: iconColor,
                opacity: 0.5,
              },
            }}
          />

          <Typography
            variant="h6"
            sx={{ mb: 2 }}
          >
            {searchText ? `搜索结果 (${filteredPlaylist.length})` : '播放列表'}
          </Typography>

          {/* 搜索结果为空 */}
          {searchText && filteredPlaylist.length === 0 && (
            <Box sx={{ py: 4, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ opacity: 0.6 }}>
                没有找到匹配 "{searchText}" 的歌曲
              </Typography>
            </Box>
          )}

          <List>
            {currentPagePlaylist.map((track, index) => {
              const actualIndex = startIndex + index
              // 在原始 playlist 中找到该曲目的真实索引
              const originalIndex = playlist.findIndex((t) => t.id === track.id)
              return (
                <React.Fragment key={track.id}>
                  <PlaylistItem
                    selected={originalIndex === currentTrackIndex}
                    onClick={() => playTrack(originalIndex)}
                    sx={{
                      backgroundColor: originalIndex === currentTrackIndex ? 'rgba(255,255,255,0.1)' : 'transparent',
                    }}
                  >
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2">{track.title}</Typography>
                    </Box>
                    <Typography
                      variant="caption"
                      sx={{ opacity: 0.7 }}
                    >
                      {formatTime(track.duration)}
                    </Typography>
                  </PlaylistItem>
                  {index < currentPagePlaylist.length - 1 && <Divider />}
                </React.Fragment>
              )
            })}
          </List>
          {/* 分页组件 */}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={handlePageChange}
                color="primary"
                sx={{
                  '& .MuiPaginationItem-root': {
                    color: iconColor,
                  },
                  '& .MuiPaginationItem-page.Mui-selected': {
                    backgroundColor: theme.palette.mode === 'dark' ? 'white' : theme.palette.primary.main,
                    color: theme.palette.mode === 'dark' ? '#667eea' : 'white',
                    '&:hover': {
                      backgroundColor: theme.palette.mode === 'dark' ? '#f0f0f0' : theme.palette.primary.dark,
                    },
                  },
                }}
              />
            </Box>
          )}
        </Grid>
      </Grid>
    </PlayerContainer>
  )
}

export default MusicPlayer
