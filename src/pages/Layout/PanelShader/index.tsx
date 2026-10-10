import React, { useEffect, useRef } from 'react'
import { Box } from '@mui/material'
import { createProgram } from '../webgl/gl'
import fragmentShader from './shader.frag'

// fragment 用 gl_FragCoord，顶点只需输出全屏四边形。
const VERTEX_SHADER = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const DPR_CAP = 2

const PanelShader: React.FC = () => {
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
      prog = createProgram(gl, VERTEX_SHADER, fragmentShader)
    } catch (err) {
      console.error('[PanelShader]', err)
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
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP)
      const rect = canvas.getBoundingClientRect()
      hasSize = rect.width > 0 && rect.height > 0
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uResolution, canvas.width, canvas.height)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // 时间按「实际播放时长」累加：暂停期间不累积，恢复后不跳变。
    let elapsed = 0
    let lastTs = performance.now()
    let running = false

    const frame = (now: number) => {
      if (disposed) return
      rafId = requestAnimationFrame(frame)
      elapsed += now - lastTs
      lastTs = now
      if (!hasSize) return
      gl.uniform1f(uTime, elapsed / 1000)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    const start = () => {
      if (running) return
      running = true
      lastTs = performance.now()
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
      sx={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
        mixBlendMode: 'soft-light',
        pointerEvents: 'none',
      }}
    />
  )
}

export default PanelShader
