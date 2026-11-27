import { useCallback, useEffect, useState } from 'react'

export interface LikedTrack {
  url: string
  title: string
  cover: string
  duration: number
  likedAt: number
}

export type LikedTrackInput = Omit<LikedTrack, 'likedAt'>

export const LIKED_STORAGE_KEY = 'music.likedTracks.v1'
export const MAX_LIKED_TRACKS = 50

const isValidLikedTrack = (value: any): value is LikedTrack =>
  !!value &&
  typeof value.url === 'string' &&
  value.url.length > 0 &&
  typeof value.title === 'string' &&
  typeof value.likedAt === 'number'

export const readLikedTracks = (): LikedTrack[] => {
  try {
    const raw = localStorage.getItem(LIKED_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isValidLikedTrack)
  } catch {
    return []
  }
}

export const writeLikedTracks = (tracks: LikedTrack[]) => {
  try {
    localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(tracks))
  } catch {
    // 隐私模式或配额满时降级为仅当前会话可用
  }
}

export const toggleLikedTrack = (
  tracks: LikedTrack[],
  track: LikedTrackInput,
  now: number = Date.now(),
): LikedTrack[] => {
  if (tracks.some((item) => item.url === track.url)) {
    return tracks.filter((item) => item.url !== track.url)
  }
  return [{ ...track, likedAt: now }, ...tracks].slice(0, MAX_LIKED_TRACKS)
}

export const isLikedTrack = (tracks: LikedTrack[], url: string): boolean =>
  tracks.some((item) => item.url === url)

export const useLikedTracks = () => {
  const [likedTracks, setLikedTracks] = useState<LikedTrack[]>(() => readLikedTracks())

  useEffect(() => {
    writeLikedTracks(likedTracks)
  }, [likedTracks])

  const toggle = useCallback((track: LikedTrackInput) => {
    setLikedTracks((prev) => toggleLikedTrack(prev, track))
  }, [])

  const isLiked = useCallback((url: string) => isLikedTrack(likedTracks, url), [likedTracks])

  return { likedTracks, toggle, isLiked }
}
