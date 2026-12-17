import React, { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Paper,
  IconButton,
  Slider,
  CardMedia,
  List,
  ListItemButton,
  Divider,
  styled,
  useTheme,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  useMediaQuery,
  Fab,
} from '@mui/material'
import {
  Shuffle,
  Repeat,
  RepeatOne,
  LibraryMusic,
  Search as SearchIcon,
  Favorite,
  FavoriteBorder,
  QueueMusic,
} from '@mui/icons-material'
import { useAudio } from 'contexts/AudioContext'
import { useLikedTracks } from './likedTracks'
import { getPageSize } from './paging'

const PlayerContainer = styled(Paper)(({ theme }) => ({
  position: 'relative',
  padding: theme.spacing(3),
  borderRadius: theme.spacing(2),
  background: 'transparent',
  color: theme.palette.mode === 'dark' ? 'white' : theme.palette.text.primary,
  height: '100%',
  minHeight: 0,
  boxSizing: 'border-box',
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

interface TrackRowProps {
  track: { url: string; title: string; cover?: string; duration: number }
  isCurrent: boolean
  isPlayable: boolean
  liked: boolean
  isMobile: boolean
  iconColor: string
  onPlay: (track: { url: string }) => void
  onToggleLiked: (track: { url: string; title: string; cover?: string; duration: number }) => void
}

const TrackRow = React.memo<TrackRowProps>(
  ({ track, isCurrent, isPlayable, liked, isMobile, iconColor, onPlay, onToggleLiked }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, pr: 0.5 }}>
      <PlaylistItem
        selected={isCurrent}
        onClick={() => onPlay(track)}
        sx={{
          flex: 1,
          minWidth: 0,
          py: isMobile ? 0.75 : 1,
          px: isMobile ? 1.25 : 1.5,
          minHeight: isMobile ? 36 : 40,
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
          onToggleLiked(track)
        }}
        sx={{
          color: liked ? '#e91e63' : iconColor,
          opacity: liked ? 1 : 0.6,
          p: isMobile ? 0.75 : 1,
          '&:hover': { opacity: 1 },
        }}
      >
        {liked ? <Favorite fontSize="small" /> : <FavoriteBorder fontSize="small" />}
      </IconButton>
    </Box>
  ),
)

const TrackProgress: React.FC<{ isMobile: boolean; iconColor: string; sliderColor: string }> = ({
  isMobile,
  iconColor,
  sliderColor,
}) => {
  const { audioRef, currentTrack } = useAudio()
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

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

    const handleEnded = () => {
      // 歌曲自然结束，由 AudioContext 处理下一曲
      setCurrentTime(0)
    }

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)
    audio.addEventListener('ended', handleEnded)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
      audio.removeEventListener('ended', handleEnded)
    }
  }, [audioRef, currentTrack])

  const formatTime = (time: number): string => {
    if (!time || isNaN(time)) return '0:00'
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const handleProgressChange = (_: Event, value: number | number[]) => {
    const newTime = value as number
    setCurrentTime(newTime)
  }

  const handleProgressChangeCommitted = (_: Event | React.SyntheticEvent, value: number | number[]) => {
    const newTime = value as number
    if (audioRef.current) {
      audioRef.current.currentTime = newTime
    }
  }

  return (
    <Box>
      <Slider
        value={currentTime}
        min={0}
        max={duration || 100}
        onChange={handleProgressChange}
        onChangeCommitted={handleProgressChangeCommitted}
        sx={{
          color: sliderColor,
          ...(isMobile ? { '&.MuiSlider-root': { padding: '4px 0' } } : {}),
          '& .MuiSlider-thumb': { width: isMobile ? 10 : 12, height: isMobile ? 10 : 12 },
        }}
      />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: -0.5 }}>
        <Typography variant="caption" sx={{ color: iconColor, opacity: 0.75 }}>{formatTime(currentTime)}</Typography>
        <Typography variant="caption" sx={{ color: iconColor, opacity: 0.75 }}>{formatTime(duration)}</Typography>
      </Box>
    </Box>
  )
}

const ROW_OVERSCAN = 12

const MusicPlayer: React.FC = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery('(max-width: 959.95px)')
  const pageSize = getPageSize(isMobile)
  const rowHeight = isMobile ? 37 : 41
  const {
    playlist,
    currentTrack,
    currentTrackIndex,
    isPlaylistLoading,
    setQueue,
    playTrack,
    repeatMode,
    setRepeatMode,
    isShuffleOn,
    setIsShuffleOn,
  } = useAudio()

  // 本地状态（仅UI相关）
  const [visibleCount, setVisibleCount] = useState(pageSize)
  const [scrollTop, setScrollTop] = useState(0)
  const [viewportHeight, setViewportHeight] = useState(0)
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
  const visibleTracks = activeTracks.slice(0, visibleCount)
  const hasMore = visibleCount < activeTracks.length

  // 切换标签、搜索或断点变化时重置已加载数量（定位请求未完成时跳过，避免目标行被裁掉）
  useEffect(() => {
    if (pendingLocateRef.current) return
    setVisibleCount(pageSize)
  }, [searchText, activeTab, pageSize])

  // 播放列表标签下，当前歌曲变化时确保对应歌曲已加载
  const lastAutoJumpedTrackRef = React.useRef(-1)
  useEffect(() => {
    if (activeTab !== 'playlist' || searchText.trim()) return
    if (lastAutoJumpedTrackRef.current === currentTrackIndex) return
    lastAutoJumpedTrackRef.current = currentTrackIndex
    if (currentTrackIndex >= 0) {
      setVisibleCount((prev) => Math.max(prev, currentTrackIndex + 1))
    }
  }, [activeTab, currentTrackIndex, searchText])

  const trackListRef = React.useRef<HTMLDivElement>(null)
  const pendingLocateRef = React.useRef(false)
  const [locateRequest, setLocateRequest] = useState(0)

  const handleLocateCurrentTrack = () => {
    if (!currentTrack || currentTrackIndex < 0 || currentTrackIndex >= playlist.length) return
    pendingLocateRef.current = true
    setLocateRequest((n) => n + 1)
    if (activeTab !== 'playlist') setActiveTab('playlist')
    if (searchText) setSearchText('')
    setVisibleCount((prev) => Math.max(prev, currentTrackIndex + 1))
  }

  useEffect(() => {
    if (!pendingLocateRef.current) return
    if (activeTab !== 'playlist' || searchText.trim()) return
    if (!currentTrack || currentTrackIndex < 0 || currentTrackIndex >= playlist.length) {
      pendingLocateRef.current = false
      return
    }
    const list = trackListRef.current
    if (!list) {
      pendingLocateRef.current = false
      return
    }
    const halfViewportRows = Math.ceil(list.clientHeight / rowHeight / 2)
    const requiredVisible = Math.min(playlist.length, currentTrackIndex + 1 + halfViewportRows)
    if (visibleCount < requiredVisible) {
      setVisibleCount((prev) => Math.max(prev, requiredVisible))
      return
    }
    const maxScroll = Math.max(0, list.scrollHeight - list.clientHeight)
    const centered = currentTrackIndex * rowHeight - Math.max(0, (list.clientHeight - rowHeight) / 2)
    const target = Math.min(maxScroll, Math.max(0, centered))
    pendingLocateRef.current = false
    list.scrollTop = target
    setScrollTop(target)
  }, [locateRequest, activeTab, searchText, currentTrack, currentTrackIndex, playlist.length, visibleCount, rowHeight])

  useEffect(() => {
    const list = trackListRef.current
    if (!list || typeof ResizeObserver === 'undefined') return
    const update = () => setViewportHeight(list.clientHeight)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(list)
    return () => ro.disconnect()
  }, [isPlaylistLoading, playlist.length])

  const handleTrackListScroll = (event: React.UIEvent<HTMLElement>) => {
    const el = event.currentTarget
    setScrollTop(el.scrollTop)
    if (el.clientHeight !== viewportHeight) setViewportHeight(el.clientHeight)
    if (el.scrollHeight - el.scrollTop - el.clientHeight > 80) return
    setVisibleCount((prev) => Math.min(prev + pageSize, activeTracks.length))
  }

  // 首屏内容不足一屏时自动补足，保证列表可滚动以继续触发加载
  useEffect(() => {
    const list = trackListRef.current
    if (!list || !hasMore) return
    // jsdom 无布局，clientHeight 为 0
    if (list.clientHeight === 0) return
    if (list.scrollHeight <= list.clientHeight) {
      setVisibleCount((prev) => Math.min(prev + pageSize, activeTracks.length))
    }
  }, [visibleCount, activeTracks.length, hasMore, pageSize])

  const urlIndexMap = React.useMemo(() => {
    const map = new Map<string, number>()
    playlist.forEach((track, index) => {
      if (!map.has(track.url)) map.set(track.url, index)
    })
    return map
  }, [playlist])

  const playTrackRef = React.useRef(playTrack)
  playTrackRef.current = playTrack

  const handleToggleLiked = React.useCallback(
    (track: { url: string; title: string; cover?: string; duration: number }) => {
      toggleLikedTrack({
        url: track.url,
        title: track.title,
        cover: track.cover || '',
        duration: track.duration,
      })
    },
    [toggleLikedTrack],
  )

  const handlePlayTrack = React.useCallback(
    (track: { url: string }) => {
      const index = urlIndexMap.get(track.url)
      if (index !== undefined) {
        playTrackRef.current(index)
      }
    },
    [urlIndexMap],
  )

  // 仅渲染视口附近的行；无布局信息（jsdom）时退化为全量渲染
  const totalLoaded = visibleTracks.length
  let windowStart = 0
  let windowEnd = totalLoaded
  if (viewportHeight > 0) {
    const contentHeight = totalLoaded * rowHeight
    const maxScroll = Math.max(0, contentHeight - viewportHeight)
    const effectiveScrollTop = Math.min(scrollTop, maxScroll)
    windowStart = Math.max(0, Math.floor(effectiveScrollTop / rowHeight) - ROW_OVERSCAN)
    windowEnd = Math.min(totalLoaded, Math.ceil((effectiveScrollTop + viewportHeight) / rowHeight) + ROW_OVERSCAN)
    if (windowEnd <= windowStart) windowEnd = Math.min(totalLoaded, windowStart + 1)
  }
  const windowedTracks = visibleTracks.slice(windowStart, windowEnd)
  const topSpacerHeight = viewportHeight > 0 ? windowStart * rowHeight : 0
  const bottomSpacerHeight = viewportHeight > 0 ? Math.max(0, (totalLoaded - windowEnd) * rowHeight) : 0

  const playMode: 'repeat-all' | 'repeat-one' | 'shuffle' = isShuffleOn
    ? 'shuffle'
    : repeatMode === 'one'
      ? 'repeat-one'
      : 'repeat-all'

  const playModeLabel =
    playMode === 'shuffle' ? '随机播放' : playMode === 'repeat-one' ? '单曲循环' : '列表循环'

  const handlePlayModeClick = () => {
    if (playMode === 'repeat-all') {
      setRepeatMode('one')
    } else if (playMode === 'repeat-one') {
      setIsShuffleOn(true)
      setRepeatMode('all')
    } else {
      setIsShuffleOn(false)
      setRepeatMode('all')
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
          height: '100%',
          minHeight: 0,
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
          height: '100%',
          minHeight: 0,
        }}
      >
        <Typography variant="h6">暂无音乐</Typography>
      </Box>
    )
  }

  const iconColor = theme.palette.mode === 'dark' ? 'white' : theme.palette.text.primary
  const sliderColor = theme.palette.mode === 'dark' ? '#fff' : theme.palette.primary.main

  const titleNode = (
    <Typography
      variant={isMobile ? 'subtitle1' : 'h5'}
      component="h2"
      noWrap
      sx={{ fontWeight: 600, lineHeight: 1.3 }}
    >
      {currentTrack?.title}
    </Typography>
  )

  const titleRow = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>{titleNode}</Box>
      <IconButton
        data-testid="play-mode-button"
        data-play-mode={playMode}
        size="small"
        aria-label={`播放模式：${playModeLabel}`}
        onClick={handlePlayModeClick}
        sx={{
          color: '#fff',
          p: isMobile ? 0.25 : 0.5,
          flexShrink: 0,
        }}
      >
        {playMode === 'shuffle' ? (
          <Shuffle sx={{ fontSize: isMobile ? 16 : 20 }} />
        ) : playMode === 'repeat-one' ? (
          <RepeatOne sx={{ fontSize: isMobile ? 16 : 20 }} />
        ) : (
          <Repeat sx={{ fontSize: isMobile ? 16 : 20 }} />
        )}
      </IconButton>
    </Box>
  )

  const progressNode = (
    <TrackProgress isMobile={isMobile} iconColor={iconColor} sliderColor={sliderColor} />
  )

  return (
    <PlayerContainer data-testid="music-player" sx={{ p: isMobile ? 1.5 : 2.5 }}>
      {/* 内容层：置于背景之上 */}
      <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
        {/* 上半部分：封面 + 控制 */}
        <Box sx={{ flexShrink: 0 }}>
          <Box sx={{ display: 'flex', gap: isMobile ? 1.5 : 2.5, alignItems: isMobile ? 'center' : 'flex-start' }}>
            {/* 封面 */}
            <Box data-testid="album-cover" sx={{ width: isMobile ? 88 : 200, flexShrink: 0 }}>
              <CoverImage src={currentTrack?.cover} />
            </Box>

            {/* 桌面端与移动端都只保留标题和进度，播放控制已在顶部导航 */}
            <Box
              sx={{
                flex: 1,
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: isMobile ? 'center' : 'space-between',
                gap: isMobile ? 0.5 : 0,
              }}
            >
              {titleRow}
              {progressNode}
            </Box>
          </Box>

          <Divider sx={{ my: isMobile ? 1 : 2, borderColor: 'rgba(255,255,255,0.2)' }} />
        </Box>

        {/* 下半部分：播放列表 - 自适应剩余高度 */}
        <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          {/* 播放列表 / 最近爱听 切换 */}
          <Tabs
            value={activeTab}
            onChange={(_, value: PlaylistTab) => setActiveTab(value)}
            variant="fullWidth"
            sx={{
              mb: 1,
              flexShrink: 0,
              minHeight: 34,
              '& .MuiTab-root': { color: iconColor, minHeight: 34, py: 0.5, fontSize: '0.8125rem' },
              '& .Mui-selected': {
                color: theme.palette.mode === 'dark' ? '#fff' : theme.palette.primary.main,
              },
              '& .MuiTabs-indicator': {
                backgroundColor: theme.palette.mode === 'dark' ? '#fff' : theme.palette.primary.main,
              },
            }}
          >
            <Tab value="playlist" label={`播放列表 (${filteredPlaylist.length})`} />
            <Tab value="liked" label={`最近爱听 (${filteredLikedTracks.length})`} />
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
              mb: 1,
              flexShrink: 0,
              '& .MuiOutlinedInput-root': {
                borderRadius: '24px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: iconColor,
                '& input': { py: isMobile ? '6px' : '8px' },
                '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.2)' },
                '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.4)' },
                '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main },
              },
              '& .MuiInputBase-input::placeholder': { color: iconColor, opacity: 0.5 },
            }}
          />

          {/* 空列表提示 */}
          {activeTracks.length === 0 && (
            <Box sx={{ py: 4, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ opacity: 0.6, color: iconColor }}>
                {searchText
                  ? `没有找到匹配 "${searchText}" 的歌曲`
                  : '还没有收藏歌曲，点击歌曲右侧的心形按钮添加'}
              </Typography>
            </Box>
          )}

          {/* 歌曲列表 - 仅此区域滚动，接近底部时加载下一批 */}
          <Box
            ref={trackListRef}
            data-testid="music-track-list"
            onScroll={handleTrackListScroll}
            sx={{
              flex: 1,
              overflowY: 'auto',
              overflowX: 'hidden',
              minHeight: 0,
              overscrollBehavior: 'contain',
              WebkitOverflowScrolling: 'touch',
              pr: 0.5,
            }}
          >
            <List disablePadding>
              {topSpacerHeight > 0 && <Box sx={{ height: topSpacerHeight }} />}
              {windowedTracks.map((track, index) => {
                const globalIndex = windowStart + index
                const isPlayable = urlIndexMap.has(track.url)
                const isCurrent = currentTrack?.url === track.url
                const liked = isLiked(track.url)
                return (
                  <React.Fragment key={track.url || `${track.title}-${globalIndex}`}>
                    <TrackRow
                      track={track}
                      isCurrent={isCurrent}
                      isPlayable={isPlayable}
                      liked={liked}
                      isMobile={isMobile}
                      iconColor={iconColor}
                      onPlay={handlePlayTrack}
                      onToggleLiked={handleToggleLiked}
                    />
                    {globalIndex < totalLoaded - 1 && <Divider />}
                  </React.Fragment>
                )
              })}
              {bottomSpacerHeight > 0 && <Box sx={{ height: bottomSpacerHeight }} />}
            </List>
            {activeTracks.length > 0 && (
              <Typography
                variant="caption"
                sx={{ display: 'block', textAlign: 'center', py: 1, opacity: 0.5, color: iconColor }}
              >
                {hasMore ? '继续向下滚动加载更多' : `已显示全部 ${activeTracks.length} 首`}
              </Typography>
            )}
          </Box>
        </Box>
      </Box>
      {isMobile && currentTrack && (
        <Fab
          data-testid="scroll-to-current-button"
          aria-label="定位到正在播放"
          size="small"
          onClick={handleLocateCurrentTrack}
          sx={{
            position: 'absolute',
            right: 16,
            bottom: 16,
            zIndex: 2,
            color: '#fff',
            bgcolor: 'rgba(99, 102, 241, 0.9)',
            '&:hover': { bgcolor: 'rgba(99, 102, 241, 1)' },
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35)',
          }}
        >
          <QueueMusic fontSize="small" />
        </Fab>
      )}
    </PlayerContainer>
  )
}

export default MusicPlayer
