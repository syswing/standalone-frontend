import React, { useEffect, useRef } from 'react'
import { Box } from '@mui/material'
import { createProgram } from '../webgl/gl'
import meteorPS from './meteor.ps'

// fragment 用 gl_FragCoord，顶点只需输出全屏四边形。
const VERTEX_SHADER = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const TARGET_FPS = 30
const FRAME_INTERVAL = 1000 / TARGET_FPS
// 流星是软光线，1x 足够；再按总像素封顶，避免 4K 屏全屏片元开销过大。
const MAX_PIXELS = 1920 * 1080

const MeteorShader: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = (canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null
    if (!gl) return

    let disposed = false
    let rafId = 0
    let prog: WebGLProgram
    try {
      prog = createProgram(gl, VERTEX_SHADER, meteorPS)
    } catch (err) {
      console.error('[MeteorShader]', err)
      return
    }
    gl.useProgram(prog)

    const uResolution = gl.getUniformLocation(prog, 'u_resolution')
    const uTime = gl.getUniformLocation(prog, 'u_time')

    const aPos = gl.getAttribLocation(prog, 'aPos')
    const quadBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    let hasSize = false
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      hasSize = rect.width > 0 && rect.height > 0
      const dpr = Math.min(window.devicePixelRatio || 1, 1)
      const pixelScale = Math.min(dpr, Math.sqrt(MAX_PIXELS / Math.max(1, rect.width * rect.height)))
      canvas.width = Math.max(1, Math.round(rect.width * pixelScale))
      canvas.height = Math.max(1, Math.round(rect.height * pixelScale))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uResolution, canvas.width, canvas.height)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // 时间按实际播放时长累加：暂停期间不累积，恢复后不跳变。
    let elapsed = 0
    let lastTs = performance.now()
    let sinceDraw = FRAME_INTERVAL
    let running = false

    const frame = (now: number) => {
      if (disposed) return
      rafId = requestAnimationFrame(frame)
      const dt = now - lastTs
      lastTs = now
      elapsed += dt
      if (!hasSize) return
      // RAF 仍按屏幕刷新率跑，只在攒够一帧间隔时才绘制。
      sinceDraw += dt
      if (sinceDraw < FRAME_INTERVAL) return
      sinceDraw %= FRAME_INTERVAL
      gl.uniform1f(uTime, elapsed / 1000)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    const start = () => {
      if (running) return
      running = true
      lastTs = performance.now()
      sinceDraw = FRAME_INTERVAL
      rafId = requestAnimationFrame(frame)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(rafId)
    }

    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }
    document.addEventListener('visibilitychange', onVisibility)
    if (!document.hidden) start()

    return () => {
      disposed = true
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
      ro.disconnect()
      gl.deleteBuffer(quadBuffer)
      gl.deleteProgram(prog)
    }
  }, [])

  return (
    <Box
      component="canvas"
      ref={canvasRef}
      data-testid="meteor-shader"
      aria-hidden="true"
      sx={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 2,
        pointerEvents: 'none',
        mixBlendMode: 'screen',
        opacity: 0.9,
      }}
    />
  )
}

export default MeteorShader
