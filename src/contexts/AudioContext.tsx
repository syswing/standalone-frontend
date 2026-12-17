import React, { createContext, useContext, useRef, useState, useEffect } from 'react'
import action from '../request/action'
import { getAdjacentUrl, isLastInQueue } from './queue'
import type { QueueItem } from './queue'

interface AudioContextType {
  audioRef: React.RefObject<HTMLAudioElement>
  isMusicPlaying: boolean
  setIsMusicPlaying: React.Dispatch<React.SetStateAction<boolean>>
  currentTrack: Track | null
  playlist: Track[]
  currentTrackIndex: number
  setCurrentTrackIndex: React.Dispatch<React.SetStateAction<number>>
  volume: number
  setVolume: React.Dispatch<React.SetStateAction<number>>
  isMuted: boolean
  setIsMuted: React.Dispatch<React.SetStateAction<boolean>>
  toggleMute: () => void
  isPlaylistLoading: boolean
  /** 指定后，下一首/上一首和自动续播都只在这个列表内循环；null 表示按主播放列表。 */
  queue: QueueItem[] | null
  setQueue: React.Dispatch<React.SetStateAction<QueueItem[] | null>>
  playTrack: (index: number) => void
  togglePlay: () => Promise<void>
  playNext: () => void
  playPrevious: () => void
  repeatMode: 'off' | 'all' | 'one'
  setRepeatMode: React.Dispatch<React.SetStateAction<'off' | 'all' | 'one'>>
  isShuffleOn: boolean
  setIsShuffleOn: React.Dispatch<React.SetStateAction<boolean>>
}

interface Track {
  id: number
  title: string
  duration: number
  cover: string
  url: string
}

const AudioContext = createContext<AudioContextType | undefined>(undefined)

export const useAudio = () => {
  const context = useContext(AudioContext)
  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider')
  }
  return context
}

const isDev = process.env.NODE_ENV === 'development'

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isMusicPlaying, setIsMusicPlaying] = useState(false)
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [playlist, setPlaylist] = useState<Track[]>([])
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0)
  const [volume, setVolume] = useState(70)
  const [isMuted, setIsMuted] = useState(false)
  const [isPlaylistLoading, setIsPlaylistLoading] = useState(true)
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('off')
  const [isShuffleOn, setIsShuffleOn] = useState(false)
  const [queue, setQueue] = useState<QueueItem[] | null>(null)

  // 队列生效时以队列为导航顺序，否则使用主播放列表
  const activeQueue = queue && queue.length > 0 ? queue : playlist

  // 使用 ref 来追踪是否是用户主动切换歌曲
  const isUserActionRef = useRef(false)

  // 初始化音量
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100
    }
  }, [volume])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted
    }
  }, [isMuted])

  const toggleMute = () => setIsMuted((prev) => !prev)

  // 获取播放列表（只在组件挂载时执行一次）
  useEffect(() => {
    const fetchPlaylist = async () => {
      setIsPlaylistLoading(true)
      try {
        const result = await action({
          path: '/Remote/all',
        })

        console.log('all music :', result)

        if (result?.data && Array.isArray(result.data)) {
          const transformedPlaylist: Track[] = result.data.map((item: any, index: number) => ({
            id: index + 1,
            title: item.name?.replace(/\.(flac|mp3|wav|m4a)$/i, '') || '未知歌曲',
            duration: item.duration || 0,
            cover: item.coverUrl
              ? (isDev ? 'http://localhost:7777/api' : 'https://syswing.icu/api') + item.coverUrl
              : 'https://picsum.photos/300/300?random=' + index,
            url: item.playUrl
              ? (isDev ? 'http://localhost:7777/api' : 'https://syswing.icu/api') + item.playUrl
              : '',
          }))

          setPlaylist(transformedPlaylist)
          console.log('Transformed playlist:', transformedPlaylist)
        }
      } catch (error) {
        console.error('获取播放列表失败:', error)
      } finally {
        setIsPlaylistLoading(false)
      }
    }

    fetchPlaylist()
  }, [])

  // 监听音频播放状态变化
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const handlePlay = () => setIsMusicPlaying(true)
    const handlePause = () => setIsMusicPlaying(false)
    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0
        audio.play().catch(console.error)
      } else if (repeatMode === 'all' || !isLastInQueue(activeQueue, currentTrack?.url)) {
        playNext()
      } else {
        setIsMusicPlaying(false)
      }
    }

    audio.addEventListener('play', handlePlay)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('ended', handleEnded)

    return () => {
      audio.removeEventListener('play', handlePlay)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('ended', handleEnded)
    }
  }, [repeatMode, currentTrackIndex, playlist, activeQueue, currentTrack])

  // 当播放列表或当前索引变化时，更新当前曲目
  useEffect(() => {
    if (playlist.length > 0 && currentTrackIndex >= 0 && currentTrackIndex < playlist.length) {
      const newTrack = playlist[currentTrackIndex]
      setCurrentTrack(newTrack)

      // 更新音频源
      if (audioRef.current && newTrack) {
        audioRef.current.src = newTrack.url

        // 如果是用户主动切换或正在播放，则自动播放新歌曲
        if (isUserActionRef.current || isMusicPlaying) {
          audioRef.current.play().catch((error) => {
            console.error('自动播放失败:', error)
            setIsMusicPlaying(false)
          })
        }

        // 重置标志
        isUserActionRef.current = false
      }
    }
  }, [playlist, currentTrackIndex])

  // 播放指定曲目
  const playTrack = (index: number) => {
    if (index >= 0 && index < playlist.length) {
      isUserActionRef.current = true
      setCurrentTrackIndex(index)
      setIsMusicPlaying(true)
    }
  }

  // 播放/暂停
  const togglePlay = async () => {
    if (!audioRef.current) return

    try {
      if (isMusicPlaying) {
        audioRef.current.pause()
      } else {
        await audioRef.current.play()
      }
    } catch (error) {
      console.error('播放错误:', error)
      setIsMusicPlaying(false)
    }
  }

  // 把队列中的 url 映射回主播放列表下标
  const playUrl = (url: string | null) => {
    if (!url) return
    const index = playlist.findIndex((track) => track.url === url)
    if (index >= 0) setCurrentTrackIndex(index)
  }

  // 下一曲
  const playNext = () => {
    if (repeatMode === 'one') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0
        audioRef.current.play().catch(console.error)
      }
      return
    }

    if (!activeQueue.length) return
    isUserActionRef.current = true

    if (isShuffleOn) {
      const randomTrack = activeQueue[Math.floor(Math.random() * activeQueue.length)]
      playUrl(randomTrack.url)
    } else {
      playUrl(getAdjacentUrl(activeQueue, currentTrack?.url, 1))
    }
  }

  // 上一曲
  const playPrevious = () => {
    if (!activeQueue.length) return
    isUserActionRef.current = true
    playUrl(getAdjacentUrl(activeQueue, currentTrack?.url, -1))
  }

  // MediaSession 的回调不能直接闭包捕获渲染期函数：它们分支依赖
  // isMusicPlaying 等状态，注册一次后会读到过期值。用 ref 转发最新引用。
  const mediaActionsRef = useRef({ playNext, playPrevious })
  useEffect(() => {
    mediaActionsRef.current = { playNext, playPrevious }
  })

  // 锁屏/系统媒体面板的播放控制
  useEffect(() => {
    if (!('mediaSession' in navigator)) return
    const ms = navigator.mediaSession
    const setHandler = (
      action: MediaSessionAction,
      handler: MediaSessionActionHandler | null,
    ) => {
      try {
        ms.setActionHandler(action, handler)
      } catch {
        // 个别 action 在部分浏览器不受支持，忽略
      }
    }

    setHandler('play', () => {
      const el = audioRef.current
      if (el) void el.play().catch(() => undefined)
    })
    setHandler('pause', () => {
      audioRef.current?.pause()
    })
    setHandler('previoustrack', () => mediaActionsRef.current.playPrevious())
    setHandler('nexttrack', () => mediaActionsRef.current.playNext())

    return () => {
      setHandler('play', null)
      setHandler('pause', null)
      setHandler('previoustrack', null)
      setHandler('nexttrack', null)
    }
  }, [])

  // 锁屏显示歌名与封面。Track 没有 artist 字段，不编造。
  useEffect(() => {
    if (!('mediaSession' in navigator)) return
    if (typeof MediaMetadata === 'undefined') return
    navigator.mediaSession.metadata = currentTrack
      ? new MediaMetadata({
          title: currentTrack.title,
          artwork: [{ src: currentTrack.cover, sizes: '300x300' }],
        })
      : null
  }, [currentTrack])

  // 锁屏按钮状态与本页同步
  useEffect(() => {
    if (!('mediaSession' in navigator)) return
    navigator.mediaSession.playbackState = isMusicPlaying ? 'playing' : 'paused'
  }, [isMusicPlaying])

  return (
    <AudioContext.Provider
      value={{
        audioRef,
        isMusicPlaying,
        setIsMusicPlaying,
        currentTrack,
        playlist,
        currentTrackIndex,
        setCurrentTrackIndex,
        volume,
        setVolume,
        isMuted,
        setIsMuted,
        toggleMute,
        isPlaylistLoading,
        queue,
        setQueue,
        playTrack,
        togglePlay,
        playNext,
        playPrevious,
        repeatMode,
        setRepeatMode,
        isShuffleOn,
        setIsShuffleOn,
      }}
    >
      {children}
      {/* 全局音频元素 */}
      <audio
        ref={audioRef}
        style={{ display: 'none' }}
      />
    </AudioContext.Provider>
  )
}
