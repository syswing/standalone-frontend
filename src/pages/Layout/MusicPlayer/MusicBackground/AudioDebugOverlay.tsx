import React, { useEffect, useRef, useState } from 'react'
import { Box } from '@mui/material'
import { useAudio } from 'contexts/AudioContext'
import {
  getOrCreateAnalyser,
  getPlaybackAudioSessionType,
  readSpectrumOrNull,
} from './audio'
import {
  DEBUG_EVENT_LIMIT,
  formatDebugTime,
  pushEvent,
  type DebugEvent,
} from './audioDebug'

interface Snapshot {
  ctxState: string
  sessionType: string
  visibility: string
  hasSignal: boolean
  lastSignalAt: number
  currentTime: number
  paused: boolean
  maxBar: number
}

const POLL_MS = 250
const SIGNAL_THRESHOLD = 0.01
const SUSPEND_PROBE_MS = 3000

const AudioDebugOverlay: React.FC = () => {
  const { audioRef } = useAudio()
  const [events, setEvents] = useState<DebugEvent[]>([])
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  const t0Ref = useRef(Date.now())

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    // 与 MusicBackground 共用同一份缓存（按元素），不会重复建图
    const state = getOrCreateAnalyser(audio)
    if (!state) return

    ;(window as unknown as { __audioDebug?: unknown }).__audioDebug = {
      ctx: state.ctx,
      analyserState: state,
      audio,
    }

    const push = (kind: string, detail: string) =>
      setEvents((prev) => pushEvent(prev, { t: Date.now(), kind, detail }))

    push('init', `ctx=${state.ctx.state} session=${getPlaybackAudioSessionType() ?? 'n/a'}`)

    const onCtxState = () => push('ctx.statechange', state.ctx.state)
    state.ctx.onstatechange = onCtxState

    const onVisibility = () => push('visibility', document.visibilityState)
    document.addEventListener('visibilitychange', onVisibility)

    // currentTime 与推进量一并记下：能区分「元素在走」和「元素卡住」
    const onMedia = (kind: string) => () => push(kind, `t=${audio.currentTime.toFixed(1)}`)
    const onPlay = onMedia('audio.play')
    const onPause = onMedia('audio.pause')
    const onWaiting = onMedia('audio.waiting')
    const onStalled = onMedia('audio.stalled')
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('waiting', onWaiting)
    audio.addEventListener('stalled', onStalled)

    let lastSignalAt = 0
    const timer = window.setInterval(() => {
      const bars = readSpectrumOrNull(state)
      let maxBar = 0
      if (bars) {
        for (let i = 0; i < bars.length; i++) if (bars[i] > maxBar) maxBar = bars[i]
      }
      if (maxBar > SIGNAL_THRESHOLD) lastSignalAt = Date.now()
      setSnapshot({
        ctxState: state.ctx.state,
        sessionType: getPlaybackAudioSessionType() ?? 'n/a',
        visibility: document.visibilityState,
        hasSignal: maxBar > SIGNAL_THRESHOLD,
        lastSignalAt,
        currentTime: audio.currentTime,
        paused: audio.paused,
        maxBar,
      })
    }, POLL_MS)

    return () => {
      window.clearInterval(timer)
      state.ctx.onstatechange = null
      document.removeEventListener('visibilitychange', onVisibility)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('waiting', onWaiting)
      audio.removeEventListener('stalled', onStalled)
      delete (window as unknown as { __audioDebug?: unknown }).__audioDebug
    }
  }, [audioRef])

  // 徒手复现「挂起 → 恢复」，不必反复锁屏
  const simulateSuspend = () => {
    const audio = audioRef.current
    if (!audio) return
    const state = getOrCreateAnalyser(audio)
    if (!state) return
    const { ctx } = state
    setEvents((prev) => pushEvent(prev, { t: Date.now(), kind: 'sim.suspend', detail: ctx.state }))
    void ctx.suspend().catch(() => undefined)
    window.setTimeout(() => {
      void ctx.resume().catch(() => undefined)
      setEvents((prev) =>
        pushEvent(prev, { t: Date.now(), kind: 'sim.resume', detail: ctx.state }),
      )
    }, SUSPEND_PROBE_MS)
  }

  return (
    <Box
      data-testid="audio-debug-overlay"
      sx={{
        position: 'fixed',
        top: 8,
        left: 8,
        zIndex: 9999,
        maxWidth: 250,
        p: 1,
        borderRadius: 1,
        bgcolor: 'rgba(0,0,0,0.82)',
        color: '#e5e7eb',
        fontFamily: 'monospace',
        fontSize: 10,
        lineHeight: 1.5,
        pointerEvents: 'auto',
      }}
    >
      <Box sx={{ fontWeight: 700, mb: 0.5 }}>audio debug</Box>
      {snapshot ? (
        <Box>
          <div data-testid="dbg-ctx">ctx: {snapshot.ctxState}</div>
          <div>session: {snapshot.sessionType}</div>
          <div>visibility: {snapshot.visibility}</div>
          <div data-testid="dbg-signal">
            signal: {snapshot.hasSignal ? `YES max=${snapshot.maxBar.toFixed(2)}` : 'NO'}
          </div>
          <div>
            lastSignal:{' '}
            {snapshot.lastSignalAt
              ? formatDebugTime(snapshot.lastSignalAt, t0Ref.current)
              : '—'}
          </div>
          <div>
            t={snapshot.currentTime.toFixed(1)} {snapshot.paused ? 'paused' : 'playing'}
          </div>
        </Box>
      ) : (
        <div>waiting for analyser…</div>
      )}
      <Box
        component="button"
        type="button"
        data-testid="dbg-suspend"
        onClick={simulateSuspend}
        sx={{
          mt: 0.5,
          px: 0.75,
          py: 0.25,
          fontSize: 10,
          fontFamily: 'inherit',
          color: '#111827',
          bgcolor: '#e5e7eb',
          border: 0,
          borderRadius: 0.5,
          cursor: 'pointer',
        }}
      >
        模拟挂起 3 秒
      </Box>
      <Box
        data-testid="dbg-events"
        sx={{ mt: 0.5, pt: 0.5, borderTop: '1px solid rgba(255,255,255,0.25)' }}
      >
        {events.slice(-DEBUG_EVENT_LIMIT).map((e, i) => (
          <div key={`${e.t}-${i}`}>
            {formatDebugTime(e.t, t0Ref.current)} {e.kind} {e.detail}
          </div>
        ))}
      </Box>
    </Box>
  )
}

export default AudioDebugOverlay
