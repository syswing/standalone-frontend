import React, { useEffect, useRef, useState } from 'react'
import { Box } from '@mui/material'
import { useAudio } from 'contexts/AudioContext'
import spectrumVS from '../shaders/spectrum.vs'
import spectrumPS from '../shaders/spectrum.ps'
import {
  DEFAULT_BAR_COUNT,
  SMOOTH_DECAY,
  getOrCreateAnalyser,
  readSpectrumOrNull,
  smoothBars,
  barsToUint8,
  attachVisibilityRecovery,
} from './audio'
import AudioDebugOverlay from './AudioDebugOverlay'
import { isAudioDebugEnabled, persistAudioDebugFlag } from './audioDebug'

const BAR_COUNT = DEFAULT_BAR_COUNT

// 复用：context 不可用时喂这个，让 smoothBars 走平滑回落而不是瞬间归零
const ZEROS = new Float32Array(BAR_COUNT)

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('createShader failed')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error(`Shader compile error: ${log}`)
  }
  return shader
}

function createProgram(gl: WebGLRenderingContext, vs: string, ps: string): WebGLProgram {
  const vsh = compileShader(gl, gl.VERTEX_SHADER, vs)
  const fsh = compileShader(gl, gl.FRAGMENT_SHADER, ps)
  const prog = gl.createProgram()
  if (!prog) throw new Error('createProgram failed')
  gl.attachShader(prog, vsh)
  gl.attachShader(prog, fsh)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog)
    throw new Error(`Program link error: ${log}`)
  }
  return prog
}

const MusicBackground: React.FC = () => {
  const { audioRef } = useAudio()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [debugOn] = useState(() => isAudioDebugEnabled(window.location.search))
  useEffect(() => {
    if (debugOn) persistAudioDebugFlag(window.location.search)
  }, [debugOn])

  useEffect(() => {
    const canvas = canvasRef.current
    const audio = audioRef.current
    if (!canvas || !audio) return

    const gl = (canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null
    if (!gl) return

    const analyserState = getOrCreateAnalyser(audio)
    if (!analyserState) return

    let disposed = false

    let prog: WebGLProgram
    try {
      prog = createProgram(gl, spectrumVS, spectrumPS)
    } catch (err) {
      console.error('[MusicBackground]', err)
      return
    }
    gl.useProgram(prog)
    const uTime = gl.getUniformLocation(prog, 'uTime')
    const uBarCount = gl.getUniformLocation(prog, 'uBarCount')
    const uSpectrum = gl.getUniformLocation(prog, 'uSpectrum')

    // 全屏四边形（triangle strip）
    const aPos = gl.getAttribLocation(prog, 'aPos')
    const quadBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    // 1D 频谱纹理（LUMINANCE, NEAREST）
    const spectrumTex = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, spectrumTex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.texImage2D(
      gl.TEXTURE_2D, 0, gl.LUMINANCE, BAR_COUNT, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE,
      new Uint8Array(BAR_COUNT),
    )
    gl.uniform1i(uSpectrum, 0)

    // 尺寸跟随容器（DPR 适配）
    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const detachVisibility = attachVisibilityRecovery(analyserState)

    // RAF 动画循环
    let bars = new Float32Array(BAR_COUNT) as any
    const start = performance.now()
    let rafId = 0

    const draw = () => {
      if (disposed) return
      rafId = requestAnimationFrame(draw)

      const target = readSpectrumOrNull(analyserState) ?? ZEROS
      bars = smoothBars(target, bars, SMOOTH_DECAY)

      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, spectrumTex)
      gl.texImage2D(
        gl.TEXTURE_2D, 0, gl.LUMINANCE, BAR_COUNT, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE,
        barsToUint8(bars),
      )
      gl.uniform1f(uTime, (performance.now() - start) / 1000)
      gl.uniform1f(uBarCount, BAR_COUNT)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    draw()

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      ro.disconnect()
      detachVisibility()
      gl.deleteTexture(spectrumTex)
      gl.deleteBuffer(quadBuffer)
      gl.deleteProgram(prog)
    }
  }, [audioRef])

  return (
    <>
      <Box
        component="canvas"
        ref={canvasRef}
        sx={{
          position: 'fixed',
          left: 10,
          right: 0,
          bottom: 0,
          width: '100%',
          height: 200,
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />
      {debugOn && <AudioDebugOverlay />}
    </>
  )
}

export default MusicBackground
