import React, { useEffect, useRef } from 'react'
import { Box } from '@mui/material'
import { useAudio } from 'contexts/AudioContext'
import spectrumVS from '../shaders/spectrum.vs'
import spectrumPS from '../shaders/spectrum.ps'
import {
  DEFAULT_BAR_COUNT,
  SMOOTH_DECAY,
  getOrCreateAnalyser,
  readSpectrum,
  smoothBars,
  barsToUint8,
  syncCompanion,
  retryCompanion,
} from './audio'

const BAR_COUNT = DEFAULT_BAR_COUNT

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

  useEffect(() => {
    const canvas = canvasRef.current
    const audio = audioRef.current
    if (!canvas || !audio) return

    // 伴播元素只向 analyser 供数（gain(0) 静音，不可听）。主元素保持直连扬声器，
    // iOS 锁屏/后台仍能出声；伴播元素锁屏被挂起静音也无妨——我们只需要它的频谱数据。
    const companion = document.createElement('audio')
    companion.preload = 'auto'
    if (audio.src) {
      companion.src = audio.src
      companion.currentTime = audio.currentTime
    }

    const gl = (canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null
    if (!gl) return

    const analyserState = getOrCreateAnalyser(companion)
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

    // 主元素状态驱动伴播元素：播放/暂停/跳转/结束即时同步。
    const sync = () => syncCompanion(audio, companion)
    audio.addEventListener('play', sync)
    audio.addEventListener('pause', sync)
    audio.addEventListener('seeked', sync)
    audio.addEventListener('ended', sync)

    // iOS 自动播放策略：非手势触发的 play() 会被拒。在下一个用户手势内清除
    // "被拦截"标记并补播一次（同一手势内 getOrCreateAnalyser 也会 resume ctx）。
    const onGesture = () => retryCompanion(audio, companion)
    document.addEventListener('pointerdown', onGesture)
    document.addEventListener('click', onGesture)

    // RAF 动画循环
    let bars = new Float32Array(BAR_COUNT)
    const start = performance.now()
    let rafId = 0

    const draw = () => {
      if (disposed) return
      rafId = requestAnimationFrame(draw)

      syncCompanion(audio, companion)
      const target = readSpectrum(analyserState)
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
      audio.removeEventListener('play', sync)
      audio.removeEventListener('pause', sync)
      audio.removeEventListener('seeked', sync)
      audio.removeEventListener('ended', sync)
      document.removeEventListener('pointerdown', onGesture)
      document.removeEventListener('click', onGesture)
      companion.pause()
      companion.removeAttribute('src')
      companion.load()
      gl.deleteTexture(spectrumTex)
      gl.deleteBuffer(quadBuffer)
      gl.deleteProgram(prog)
    }
  }, [audioRef])

  return (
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
  )
}

export default MusicBackground
