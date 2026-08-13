declare module 'dplayer' {
  interface DPlayerVideo {
    url: string
    type?: string
    customType?: Record<string, (video: HTMLVideoElement, player: DPlayer) => void>
  }

  interface DPlayerOptions {
    container: HTMLElement
    autoplay?: boolean
    video: DPlayerVideo
    theme?: string
  }

  export default class DPlayer {
    constructor(options: DPlayerOptions)
    destroy(): void
    play(): void
    pause(): void
    video: HTMLVideoElement
  }
}
