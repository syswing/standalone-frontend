import React, { useEffect, useRef } from 'react'
import { Box } from '@mui/material'

type Kind = 'star' | 'dust'

interface Particle {
  kind: Kind
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  orbitUntil: number
  size: number
  color: number
  phase: number
  travelScale: number
}

interface TrailPoint {
  x: number
  y: number
  vx: number
  vy: number
  time: number
}

interface Attractor {
  x: number
  y: number
}

const MAX_PARTICLES = 60
const MAX_DPR = 2
const MAX_PIXELS = 2560 * 1440
const COLORS = ['#d97706', '#f59e0b', '#fbbf24']
const CORE_COLOR = '#fff3d6'
const IDLE_DELAY = 900
const IDLE_INTERVAL = 2.6

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function createGlowSprite(): HTMLCanvasElement | null {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 64
  const ctx = sprite.getContext('2d')
  if (!ctx) return null
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  // 半透明暖金，叠在白色面板上仍然有颜色
  gradient.addColorStop(0, 'rgba(217, 119, 6, 0.58)')
  gradient.addColorStop(0.45, 'rgba(217, 119, 6, 0.26)')
  gradient.addColorStop(1, 'rgba(217, 119, 6, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  return sprite
}

function createParticle(kind: Kind, x: number, y: number, vx: number, vy: number): Particle {
  const star = kind === 'star'
  return {
    kind,
    x,
    y,
    vx,
    vy,
    age: 0,
    life: star ? 3.8 + 1.4 * Math.random() : 2.8 + 1.6 * Math.random(),
    orbitUntil: 0.6 + 0.35 * Math.random(),
    size: 0.7 * (star ? 8 + 14 * Math.pow(Math.random(), 1.3) : 1.6 + 2 * Math.pow(Math.random(), 2)),
    color: Math.floor(Math.random() * COLORS.length),
    phase: Math.random(),
    travelScale: 0.84,
  }
}

function twinkle(particle: Particle): number {
  return clamp(
    0.5 +
      0.35 * Math.sin(particle.age * (24 + 16 * particle.phase) + 31 * particle.phase) +
      0.25 * Math.sin(particle.age * (37 + 13 * particle.phase) + 13 * particle.phase + 1.7),
    0,
    1
  )
}

function drawStarPath(ctx: CanvasRenderingContext2D) {
  ctx.beginPath()
  ctx.moveTo(0, -1)
  ctx.quadraticCurveTo(0.2, -0.2, 1, 0)
  ctx.quadraticCurveTo(0.2, 0.2, 0, 1)
  ctx.quadraticCurveTo(-0.2, 0.2, -1, 0)
  ctx.quadraticCurveTo(-0.2, -0.2, 0, -1)
  ctx.closePath()
  ctx.fill()
}

const SparkleEffect: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const glow = createGlowSprite()
    if (!ctx || !glow) return

    let disposed = false
    let running = false
    let rafId = 0
    let lastTs = performance.now()

    let sceneW = 0
    let sceneH = 0
    let pixelScale = 1

    let particles: Particle[] = []
    let trail: TrailPoint[] = []
    const pointer = { x: 0, y: 0, vx: 0, vy: 0 }
    const idleAnchor: Attractor = { x: 0, y: 0 }
    let lastPointerTs = -Infinity
    let idleTimer = IDLE_INTERVAL - 0.7
    let spawnAcc = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      sceneW = rect.width
      sceneH = rect.height
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      pixelScale = Math.min(dpr, Math.sqrt(MAX_PIXELS / Math.max(1, sceneW * sceneH)))
      canvas.width = Math.max(1, Math.round(sceneW * pixelScale))
      canvas.height = Math.max(1, Math.round(sceneH * pixelScale))
      ctx.setTransform(pixelScale, 0, 0, pixelScale, 0, 0)
      if (!idleAnchor.x) {
        idleAnchor.x = sceneW / 2
        idleAnchor.y = sceneH * 0.35
      }
    }

    const resetPointer = () => {
      pointer.vx = 0
      pointer.vy = 0
      trail = []
      lastPointerTs = -Infinity
    }

    const emitIdleBurst = (now: number) => {
      const ax = sceneW * (0.2 + 0.6 * Math.random())
      const ay = sceneH * (0.15 + 0.45 * Math.random())
      idleAnchor.x = ax
      idleAnchor.y = ay
      for (let i = 0; i < 6 && particles.length < MAX_PARTICLES; i++) {
        const angle = (i * Math.PI) / 3 + (now / 1000) * 0.78 + (Math.random() - 0.5) * 0.28
        const radius = 10 + 12 * Math.random()
        const kind: Kind = i % 2 === 0 ? 'star' : 'dust'
        particles.push(
          createParticle(
            kind,
            ax + Math.cos(angle) * radius,
            ay + Math.sin(angle) * radius,
            Math.cos(angle) * 24,
            Math.sin(angle) * 24
          )
        )
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!event.isPrimary || event.pointerType === 'touch') return
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        resetPointer()
        return
      }
      const now = performance.now()
      const elapsed = (now - lastPointerTs) / 1000
      if (elapsed < 0.18) {
        const step = Math.max(0.008, elapsed)
        const speed = Math.hypot((x - pointer.x) / step, (y - pointer.y) / step)
        const cap = Math.min(1, 1400 / Math.max(1, speed))
        pointer.vx = pointer.vx * 0.35 + ((x - pointer.x) / step) * cap * 0.65
        pointer.vy = pointer.vy * 0.35 + ((y - pointer.y) / step) * cap * 0.65
      } else {
        pointer.vx = 0
        pointer.vy = 0
      }
      pointer.x = x
      pointer.y = y
      lastPointerTs = now
      idleTimer = 0
      while (trail.length > 0 && now - trail[0].time > 700) trail.shift()
      trail.push({ x, y, vx: pointer.vx, vy: pointer.vy, time: now })
    }

    // 取约 110ms 前的指针轨迹，用速度决定星尘密度
    const sampleTrail = (now: number) => {
      const target = now - 110
      for (let i = trail.length - 1; i >= 0; i--) {
        const point = trail[i]
        if (point.time > target) continue
        const next = trail[i + 1]
        if (next && next.time - point.time < 180) {
          const ratio = (target - point.time) / (next.time - point.time)
          return {
            x: point.x + (next.x - point.x) * ratio,
            y: point.y + (next.y - point.y) * ratio,
            vx: point.vx + (next.vx - point.vx) * ratio,
            vy: point.vy + (next.vy - point.vy) * ratio,
            strength: 1,
          }
        }
        const strength = Math.max(0, 1 - (target - point.time) / 500)
        return strength > 0 ? { ...point, strength } : null
      }
      return null
    }

    const step = (now: number, dt: number) => {
      const pointerActive = now - lastPointerTs < IDLE_DELAY
      if (!pointerActive) {
        idleTimer += dt
        if (idleTimer >= IDLE_INTERVAL) {
          idleTimer = 0
          emitIdleBurst(now)
        }
      }

      const sample = pointerActive ? sampleTrail(now) : null
      const speed = sample ? Math.hypot(sample.vx, sample.vy) : 0
      if (sample && speed >= 40) {
        spawnAcc += 12 * Math.min(1, speed / 450) * sample.strength * dt
        spawnAcc = Math.min(spawnAcc, 12)
        while (spawnAcc >= 1 && particles.length < MAX_PARTICLES) {
          spawnAcc -= 1
          const angle = Math.random() * Math.PI * 2
          const radius = 3 + Math.random() * 14
          const kind: Kind = Math.random() < 0.3 ? 'star' : 'dust'
          particles.push(
            createParticle(
              kind,
              pointer.x + Math.cos(angle) * radius,
              pointer.y + Math.sin(angle) * radius,
              pointer.vx * 0.1,
              pointer.vy * 0.1
            )
          )
        }
      } else {
        spawnAcc = 0
      }

      const attractor = pointerActive ? pointer : idleAnchor
      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i]
        particle.age += dt
        if (particle.age >= particle.life) {
          particles.splice(i, 1)
          continue
        }
        if (particle.age < particle.orbitUntil) {
          const dx = particle.x - attractor.x
          const dy = particle.y - attractor.y
          const distance = Math.max(1, Math.hypot(dx, dy))
          const ux = dx / distance
          const uy = dy / distance
          const radial = 16 + 46 * particle.phase
          const tangent = 380 + 160 * particle.phase
          const carryX = pointerActive ? pointer.vx * 0.5 : 0
          const carryY = pointerActive ? pointer.vy * 0.5 : 0
          const smooth = Math.min(1, dt * 10)
          particle.vx += (-uy * tangent + ux * (radial - distance) * 7 + carryX - particle.vx) * smooth
          particle.vy += (ux * tangent + uy * (radial - distance) * 7 + carryY - particle.vy) * smooth
        } else {
          const smooth = Math.min(1, dt * 2.5)
          particle.vx += (Math.sin(particle.age * 2 + particle.phase * 6) * 14 - particle.vx) * smooth
          particle.vy += (-22 - particle.vy) * smooth
        }
        particle.x += particle.vx * dt * particle.travelScale
        particle.y += particle.vy * dt * particle.travelScale
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, sceneW, sceneH)
      for (const particle of particles) {
        const tw = twinkle(particle)
        const alpha =
          Math.min(1, particle.age / 0.2) *
          Math.min(1, Math.max(0, (particle.life - particle.age) / 1.15)) *
          (0.5 + 0.5 * tw)
        if (alpha <= 0.02) continue

        const pop = Math.min(1, particle.age / 0.3)
        const core = particle.size * (1 + 0.3 * Math.sin(pop * Math.PI)) * (0.55 + 0.45 * tw)
        const glowRadius = core * 2 + 10

        ctx.globalAlpha = alpha
        ctx.drawImage(glow, particle.x - glowRadius, particle.y - glowRadius, glowRadius * 2, glowRadius * 2)

        const rotation = (particle.phase - 0.5) * 0.7 + 0.12 * Math.sin(6 * particle.age + 9 * particle.phase)
        ctx.save()
        ctx.translate(particle.x, particle.y)
        ctx.rotate(rotation)
        ctx.fillStyle = COLORS[particle.color]
        if (particle.kind === 'star') {
          ctx.scale(core, core)
          drawStarPath(ctx)
        } else {
          ctx.beginPath()
          ctx.arc(0, 0, core, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()

        const spark = Math.max(0, (tw - 0.7) / 0.3)
        if (spark > 0.05) {
          ctx.save()
          ctx.translate(particle.x, particle.y)
          ctx.rotate(rotation)
          ctx.globalAlpha = Math.min(1, alpha * (0.6 + 1.6 * spark))
          ctx.fillStyle = CORE_COLOR
          const hot = core * 0.55
          if (particle.kind === 'star') {
            ctx.scale(hot, hot)
            drawStarPath(ctx)
          } else {
            ctx.beginPath()
            ctx.arc(0, 0, hot, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.restore()
        }
      }
      ctx.globalAlpha = 1
    }

    const frame = (now: number) => {
      if (disposed) return
      rafId = requestAnimationFrame(frame)
      const dt = clamp((now - lastTs) / 1000, 0, 0.05)
      lastTs = now
      if (!sceneW || !sceneH) return
      step(now, dt)
      draw()
    }

    const start = () => {
      if (running || disposed) return
      running = true
      lastTs = performance.now()
      rafId = requestAnimationFrame(frame)
    }

    const stop = () => {
      running = false
      cancelAnimationFrame(rafId)
    }

    const onVisibilityChange = () => {
      if (document.hidden) stop()
      else start()
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    document.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', resetPointer)
    window.addEventListener('blur', resetPointer)
    document.addEventListener('visibilitychange', onVisibilityChange)
    if (!document.hidden) start()

    return () => {
      disposed = true
      stop()
      observer.disconnect()
      document.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', resetPointer)
      window.removeEventListener('blur', resetPointer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      particles = []
      trail = []
    }
  }, [])

  return (
    <Box
      component="canvas"
      ref={canvasRef}
      data-testid="sparkle-effect"
      aria-hidden="true"
      sx={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 2,
        pointerEvents: 'none',
      }}
    />
  )
}

export default SparkleEffect
