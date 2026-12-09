'use client'

import { useEffect, useRef } from 'react'

// Site-wide animated backdrop with three layers:
//   1. Slow-drifting glowing colour blobs
//   2. A faint grid that lights up around the cursor
//   3. Floating particles that link up and drift away from the pointer
// All colours read the live --primary token, so the backdrop follows ColorCycler.
// Fixed behind everything, pointer-events:none, and static for reduced motion.
export default function AnimatedBackground() {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    let w = 0
    let h = 0
    const mouse = { x: -9999, y: -9999 }

    type P = { x: number; y: number; vx: number; vy: number; r: number }
    let particles: P[] = []

    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(90, (w * h) / (coarse ? 26000 : 16000)))
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6,
      }))
    }

    // Read the current accent colour (an HSL triple like "43 76% 46%").
    let accent = '43 76% 46%'
    const readAccent = () => {
      const v = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim()
      if (v) accent = v
    }
    const color = (a: number) => `hsl(${accent} / ${a})`

    const LINK = 130
    const REPEL = 120

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const p of particles) {
        if (!reduceMotion) {
          const dx = p.x - mouse.x
          const dy = p.y - mouse.y
          const d = Math.hypot(dx, dy)
          if (d < REPEL && d > 0) {
            const f = (1 - d / REPEL) * 1.2
            p.x += (dx / d) * f
            p.y += (dy / d) * f
          }
          p.x += p.vx
          p.y += p.vy
          if (p.x < 0) p.x = w
          if (p.x > w) p.x = 0
          if (p.y < 0) p.y = h
          if (p.y > h) p.y = 0
        }
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = color(0.7)
        ctx.fill()
      }
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i]
          const b = particles[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < LINK) {
            ctx.strokeStyle = color((1 - d / LINK) * 0.25)
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }
    }

    let raf = 0
    let frame = 0
    const loop = () => {
      if (frame++ % 30 === 0) readAccent()
      draw()
      raf = requestAnimationFrame(loop)
    }

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      root.style.setProperty('--mx', `${e.clientX}px`)
      root.style.setProperty('--my', `${e.clientY}px`)
    }
    const onLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
    }
    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !reduceMotion) raf = requestAnimationFrame(loop)
    }

    readAccent()
    resize()
    if (reduceMotion) draw()
    else raf = requestAnimationFrame(loop)

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <div ref={rootRef} aria-hidden="true" className="awb-root">
      <div className="awb-blob awb-blob-1" />
      <div className="awb-blob awb-blob-2" />
      <div className="awb-blob awb-blob-3" />
      <div className="awb-grid" />
      <div className="awb-grid awb-grid-glow" />
      <canvas ref={canvasRef} className="awb-canvas" />
    </div>
  )
}
