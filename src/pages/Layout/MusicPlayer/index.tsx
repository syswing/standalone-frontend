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
  Tabs,
  Tab,
  useMediaQuery,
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
  Favorite,
  FavoriteBorder,
} from '@mui/icons-material'
import { useAudio } from 'contexts/AudioContext'
import { useLikedTracks } from './likedTracks'
import { getPageSize, getTotalPages } from './paging'

interface Track {
  id: number
  title: string
  duration: number
  cover: string
  url: string
}

const PlayerContainer = styled(Paper)(({ theme }) => ({
  position: 'relative',
  padding: theme.spacing(3),
  borderRadius: theme.spacing(2),
  background: 'transparent',
  color: theme.palette.mode === 'dark' ? 'white' : theme.palette.text.primary,
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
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

type PlaylistTab = 'playlist' | 'liked'

const MusicPlayer: React.FC = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery('(max-width: 959.95px)')
  const pageSize = getPageSize(isMobile)
  const {
    audioRef,
    isMusicPlaying,
    playlist,
    currentTrack,
    currentTrackIndex,
    volume,
    setVolume,
    isPlaylistLoading,
    setQueue,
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
  const [activeTab, setActiveTab] = useState<PlaylistTab>('playlist')
  const { likedTracks, toggle: toggleLikedTrack, isLiked } = useLikedTracks()

  // 根据搜索词过滤播放列表
  const filteredPlaylist = React.useMemo(() => {
    if (!searchText.trim()) return playlist
    const lowerSearch = searchText.toLowerCase()
    return playlist.filter((track) =>
      track.title.toLowerCase().includes(lowerSearch)
    )
  }, [playlist, searchText])

  const filteredLikedTracks = React.useMemo(() => {
    if (!searchText.trim()) return likedTracks
    const lowerSearch = searchText.toLowerCase()
    return likedTracks.filter((track) => track.title.toLowerCase().includes(lowerSearch))
  }, [likedTracks, searchText])

  // 最近爱听标签下，上一首/下一首只在收藏列表内循环
  useEffect(() => {
    setQueue(activeTab === 'liked' ? likedTracks : null)
    return () => setQueue(null)
  }, [activeTab, likedTracks, setQueue])

  const activeTracks = activeTab === 'playlist' ? filteredPlaylist : filteredLikedTracks

  // 分页基于当前标签页 + 搜索结果
  const totalPages = getTotalPages(activeTracks.length, pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const currentPageTracks = activeTracks.slice(startIndex, startIndex + pageSize)

  // 切换标签、搜索或断点变化时重置到第一页
  useEffect(() => {
    setCurrentPage(1)
  }, [searchText, activeTab, pageSize])

  // 收藏/取消收藏列表变化后，当前页可能越界
  useEffect(() => {
    if (currentPage > Math.max(totalPages, 1)) {
      setCurrentPage(Math.max(totalPages, 1))
    }
  }, [currentPage, totalPages])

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

  // 播放列表标签下，当前歌曲变化时自动跳到对应页；手动翻页不触发
  const lastAutoJumpedTrackRef = React.useRef(-1)
  useEffect(() => {
    if (activeTab !== 'playlist') return
    if (lastAutoJumpedTrackRef.current === currentTrackIndex) return
    lastAutoJumpedTrackRef.current = currentTrackIndex
    setCurrentPage(Math.floor(currentTrackIndex / pageSize) + 1)
  }, [activeTab, currentTrackIndex, pageSize])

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

  const handleToggleLiked = (track: { url: string; title: string; cover?: string; duration: number }) => {
    toggleLikedTrack({
      url: track.url,
      title: track.title,
      cover: track.cover || '',
      duration: track.duration,
    })
  }

  const handlePlayTrack = (track: { url: string }) => {
    const index = playlist.findIndex((item) => item.url === track.url)
    if (index >= 0) {
      playTrack(index)
    }
  }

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
      {/* 内容层：置于背景之上 */}
      <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
      {/* 上半部分：封面 + 控制 */}
      <Box sx={{ flexShrink: 0 }}>
        <Grid container spacing={3}>
          {/* 左侧封面和控制 */}
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%', backgroundColor: 'transparent', boxShadow: 'none' }}>
              <CoverImage src={currentTrack?.cover} />
            </Card>
          </Grid>

          {/* 右侧播放控制 */}
          <Grid item xs={12} md={8}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h5" component="h2" gutterBottom>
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
                  '& .MuiSlider-thumb': { width: 12, height: 12 },
                }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption">{formatTime(currentTime)}</Typography>
                <Typography variant="caption">{formatTime(duration)}</Typography>
              </Box>
            </Box>

            {/* 控制按钮 */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
              <IconButton onClick={toggleShuffle} sx={{ color: isShuffleOn ? theme.palette.primary.main : iconColor }}>
                <Shuffle sx={{ fontSize: 20 }} />
              </IconButton>
              <IconButton onClick={playPrevious} sx={{ color: iconColor }}>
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
              <IconButton onClick={playNext} sx={{ color: iconColor }}>
                <SkipNext sx={{ fontSize: 30 }} />
              </IconButton>
              <IconButton onClick={toggleRepeatMode} sx={{ color: repeatMode !== 'off' ? theme.palette.primary.main : iconColor }}>
                {repeatMode === 'one' ? <RepeatOne sx={{ fontSize: 20 }} /> : <Repeat sx={{ fontSize: 20 }} />}
              </IconButton>
            </Box>

            {/* 音量控制 */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 1 }}>
              <IconButton onClick={toggleMute} size="small" sx={{ color: iconColor }}>
                {isMuted || volume === 0 ? <VolumeMute sx={{ fontSize: 20 }} /> : volume < 50 ? <VolumeDown sx={{ fontSize: 20 }} /> : <VolumeUp sx={{ fontSize: 20 }} />}
              </IconButton>
              <Slider
                value={isMuted ? 0 : volume}
                min={0}
                max={100}
                onChange={handleVolumeChange}
                sx={{
                  color: theme.palette.mode === 'dark' ? '#fff' : theme.palette.primary.main,
                  maxWidth: 200,
                  '& .MuiSlider-thumb': { width: 12, height: 12 },
                }}
              />
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.2)' }} />
      </Box>

      {/* 下半部分：播放列表 - 自适应剩余高度 */}
      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        {/* 播放列表 / 最近爱听 切换 */}
        <Tabs
          value={activeTab}
          onChange={(_, value: PlaylistTab) => setActiveTab(value)}
          variant="fullWidth"
          sx={{
            mb: 1.5,
            flexShrink: 0,
            minHeight: 36,
            '& .MuiTab-root': { color: iconColor, minHeight: 36, fontSize: '0.875rem' },
            '& .Mui-selected': {
              color: theme.palette.mode === 'dark' ? '#fff' : theme.palette.primary.main,
            },
            '& .MuiTabs-indicator': {
              backgroundColor: theme.palette.mode === 'dark' ? '#fff' : theme.palette.primary.main,
            },
          }}
        >
          <Tab value="playlist" label="播放列表" />
          <Tab value="liked" label={`最近爱听 (${likedTracks.length})`} />
        </Tabs>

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
            flexShrink: 0,
            '& .MuiOutlinedInput-root': {
              borderRadius: '24px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              color: iconColor,
              '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.2)' },
              '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.4)' },
              '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main },
            },
            '& .MuiInputBase-input::placeholder': { color: iconColor, opacity: 0.5 },
          }}
        />

        <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1 }}>
          <Typography variant="h6">
            {searchText
              ? `搜索结果 (${activeTracks.length})`
              : activeTab === 'playlist'
                ? '播放列表'
                : '最近爱听'}
          </Typography>
          {totalPages > 1 && (
            <Pagination
              count={totalPages}
              page={currentPage}
              onChange={handlePageChange}
              color="primary"
              size="small"
              sx={{
                '& .MuiPaginationItem-root': { color: iconColor },
                '& .MuiPaginationItem-page.Mui-selected': {
                  backgroundColor: theme.palette.mode === 'dark' ? 'white' : theme.palette.primary.main,
                  color: theme.palette.mode === 'dark' ? '#667eea' : 'white',
                  '&:hover': {
                    backgroundColor: theme.palette.mode === 'dark' ? '#f0f0f0' : theme.palette.primary.dark,
                  },
                },
              }}
            />
          )}
        </Box>

        {/* 空列表提示 */}
        {activeTracks.length === 0 && (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ opacity: 0.6 }}>
              {searchText
                ? `没有找到匹配 "${searchText}" 的歌曲`
                : '还没有收藏歌曲，点击歌曲右侧的心形按钮添加'}
            </Typography>
          </Box>
        )}

        {/* 歌曲列表 - 按可用高度在区域内滚动 */}
        <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0, maxHeight: isMobile ? '40dvh' : '52vh' }}>
          <List>
            {currentPageTracks.map((track, index) => {
              const playIndex = playlist.findIndex((item) => item.url === track.url)
              const isPlayable = playIndex >= 0
              const isCurrent = currentTrack?.url === track.url
              const liked = isLiked(track.url)
              return (
                <React.Fragment key={track.url || `${track.title}-${startIndex + index}`}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, pr: 0.5 }}>
                    <PlaylistItem
                      selected={isCurrent}
                      onClick={() => handlePlayTrack(track)}
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        mb: 0,
                        backgroundColor: isCurrent ? 'rgba(255,255,255,0.1)' : 'transparent',
                        opacity: isPlayable ? 1 : 0.5,
                        cursor: isPlayable ? 'pointer' : 'default',
                      }}
                    >
                      <Typography variant="body2" noWrap>{track.title}</Typography>
                    </PlaylistItem>
                    <IconButton
                      size="small"
                      aria-label={liked ? '取消收藏' : '收藏'}
                      onClick={(event) => {
                        event.stopPropagation()
                        handleToggleLiked(track)
                      }}
                      sx={{
                        color: liked ? '#e91e63' : iconColor,
                        opacity: liked ? 1 : 0.6,
                        '&:hover': { opacity: 1 },
                      }}
                    >
                      {liked ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
                    </IconButton>
                  </Box>
                  {index < currentPageTracks.length - 1 && <Divider />}
                </React.Fragment>
              )
            })}
          </List>
        </Box>
      </Box>
      </Box>
    </PlayerContainer>
  )
}

export default MusicPlayer
