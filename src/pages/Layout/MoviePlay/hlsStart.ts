import Hls from 'hls.js'

export function startHlsWithStartBuffer({
  url,
  video,
  onReady,
  segments = 2,
  timeoutMs = 10000,
}: {
  url: string
  video: HTMLVideoElement
  onReady: () => void
  segments?: number
  timeoutMs?: number
}): { hls: Hls; cancel: () => void } {
  const hls = new Hls()
  hls.loadSource(url)
  hls.attachMedia(video)

  let mainFrags = 0
  let fired = false
  const fire = () => {
    if (fired) return
    fired = true
    window.clearTimeout(timer)
    onReady()
  }
  const timer = window.setTimeout(fire, timeoutMs)
  hls.on(Hls.Events.FRAG_BUFFERED, (_event, data) => {
    if (data?.frag?.type !== 'main') return
    mainFrags++
    if (mainFrags >= segments) fire()
  })
  const cancel = () => {
    fired = true
    window.clearTimeout(timer)
  }
  return { hls, cancel }
}
