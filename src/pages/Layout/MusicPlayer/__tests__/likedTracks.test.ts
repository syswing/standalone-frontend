import {
  LIKED_STORAGE_KEY,
  MAX_LIKED_TRACKS,
  readLikedTracks,
  writeLikedTracks,
  toggleLikedTrack,
  isLikedTrack,
  type LikedTrack,
  type LikedTrackInput,
} from '../likedTracks'

const track = (url: string, title = url): LikedTrackInput => ({
  url,
  title,
  cover: '',
  duration: 180,
})

const liked = (url: string, likedAt: number): LikedTrack => ({ ...track(url), likedAt })

describe('likedTracks 存储', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('没有存储时返回空列表', () => {
    expect(readLikedTracks()).toEqual([])
  })

  test('损坏的 JSON 返回空列表', () => {
    localStorage.setItem(LIKED_STORAGE_KEY, '{not-json')
    expect(readLikedTracks()).toEqual([])
  })

  test('非数组内容返回空列表', () => {
    localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify({ url: 'a' }))
    expect(readLikedTracks()).toEqual([])
  })

  test('忽略缺少 url / title / likedAt 的脏数据', () => {
    localStorage.setItem(
      LIKED_STORAGE_KEY,
      JSON.stringify([liked('a', 1), { url: 'b' }, { title: 'C', likedAt: 2 }, null]),
    )
    expect(readLikedTracks()).toEqual([liked('a', 1)])
  })

  test('写入后可以完整读回', () => {
    const data = [liked('b', 200), liked('a', 100)]
    writeLikedTracks(data)
    expect(readLikedTracks()).toEqual(data)
  })
})

describe('toggleLikedTrack', () => {
  test('收藏新歌时放到最前面并记录收藏时间', () => {
    expect(toggleLikedTrack([], track('a'), 100)).toEqual([liked('a', 100)])
  })

  test('再次点击同一首歌会取消收藏', () => {
    expect(toggleLikedTrack([liked('a', 100)], track('a'), 200)).toEqual([])
  })

  test('取消后重新收藏会置顶且不重复', () => {
    const removed = toggleLikedTrack([liked('b', 200), liked('a', 100)], track('a'), 300)
    const readded = toggleLikedTrack(removed, track('a'), 400)
    expect(readded.map((item) => item.url)).toEqual(['a', 'b'])
    expect(readded[0].likedAt).toBe(400)
  })

  test(`最多保留 ${MAX_LIKED_TRACKS} 首，超出时丢弃最旧`, () => {
    let result: LikedTrack[] = []
    for (let i = 0; i < MAX_LIKED_TRACKS + 3; i++) {
      result = toggleLikedTrack(result, track(`s${i}`), i)
    }
    expect(result).toHaveLength(MAX_LIKED_TRACKS)
    expect(result[0].url).toBe(`s${MAX_LIKED_TRACKS + 2}`)
    expect(result.some((item) => item.url === 's0')).toBe(false)
  })
})

describe('isLikedTrack', () => {
  test('按 url 判断是否已收藏', () => {
    const list = [liked('a', 1)]
    expect(isLikedTrack(list, 'a')).toBe(true)
    expect(isLikedTrack(list, 'b')).toBe(false)
  })
})
