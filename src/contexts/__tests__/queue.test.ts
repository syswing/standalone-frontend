import { getAdjacentUrl, isLastInQueue } from '../queue'

const tracks = [
  { url: '/a.mp3' },
  { url: '/b.mp3' },
  { url: '/c.mp3' },
]

describe('getAdjacentUrl', () => {
  test('下一首取列表中的后一首', () => {
    expect(getAdjacentUrl(tracks, '/a.mp3', 1)).toBe('/b.mp3')
  })

  test('最后一首的下一首回绕到第一首', () => {
    expect(getAdjacentUrl(tracks, '/c.mp3', 1)).toBe('/a.mp3')
  })

  test('第一首的上一首回绕到最后一首', () => {
    expect(getAdjacentUrl(tracks, '/a.mp3', -1)).toBe('/c.mp3')
  })

  test('当前曲不在队列中时，下一首取第一首、上一首取最后一首', () => {
    expect(getAdjacentUrl(tracks, '/x.mp3', 1)).toBe('/a.mp3')
    expect(getAdjacentUrl(tracks, '/x.mp3', -1)).toBe('/c.mp3')
  })

  test('空队列返回 null', () => {
    expect(getAdjacentUrl([], '/a.mp3', 1)).toBeNull()
  })
})

describe('isLastInQueue', () => {
  test('最后一首返回 true', () => {
    expect(isLastInQueue(tracks, '/c.mp3')).toBe(true)
  })

  test('非最后一首返回 false', () => {
    expect(isLastInQueue(tracks, '/b.mp3')).toBe(false)
  })

  test('当前曲不在队列中返回 false', () => {
    expect(isLastInQueue(tracks, '/x.mp3')).toBe(false)
  })
})
