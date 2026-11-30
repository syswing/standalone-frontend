export interface QueueItem {
  url: string
}

const findPosition = (tracks: QueueItem[], url: string | undefined): number =>
  url ? tracks.findIndex((track) => track.url === url) : -1

/** 队列中相对当前曲的相邻曲目 url；当前曲不在队列时从端点开始，空队列返回 null。 */
export const getAdjacentUrl = (
  tracks: QueueItem[],
  currentUrl: string | undefined,
  direction: 1 | -1,
): string | null => {
  if (!tracks.length) return null
  const position = findPosition(tracks, currentUrl)
  if (position < 0) {
    return direction === 1 ? tracks[0].url : tracks[tracks.length - 1].url
  }
  const next = (position + direction + tracks.length) % tracks.length
  return tracks[next].url
}

/** 当前曲是否为队列最后一首，用于 repeat=off 时判断是否停止。 */
export const isLastInQueue = (tracks: QueueItem[], currentUrl: string | undefined): boolean => {
  const position = findPosition(tracks, currentUrl)
  return position >= 0 && position === tracks.length - 1
}
