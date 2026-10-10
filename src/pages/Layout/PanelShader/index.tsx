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

// 图案是低频噪声，叠加在壁纸上且被蒙版压暗，1x 渲染肉眼无差，
// 但像素数减半（高 DPI 屏更明显），直接省掉一半片元开销。
const DPR_CAP = 1

// 动画极慢（u_time 系数仅 0.15），30fps 与满帧视觉无差。
// 关键收益不在片元本身（实测 ~0.3ms/面板），而在于：新帧 + soft-light 合成 +
// 蒙版的 backdrop-filter 每帧都要重做，高刷屏(120Hz+)下这是整页卡顿的源头。
// 把产帧频率压到 30fps，合成开销随之降到 1/4 左右。
const TARGET_FPS = 30
const FRAME_INTERVAL = 1000 / TARGET_FPS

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
    let sinceDraw = FRAME_INTERVAL
    let running = false

    const frame = (now: number) => {
      if (disposed) return
      rafId = requestAnimationFrame(frame)
      const dt = now - lastTs
      lastTs = now
      elapsed += dt
      if (!hasSize) return
      // 节流：RAF 仍按屏幕刷新率跑（回调本身几乎不耗），只在攒够一帧间隔时才绘制，
      // 未绘制时 canvas 内容不变、图层不脏，合成器可跳过重混合。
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
