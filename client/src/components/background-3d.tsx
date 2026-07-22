import { useRef, useEffect } from 'react'

// Lightweight 3D constellation mesh rendered on a <canvas>.
// Points drift slowly; nearby points are connected by lines that fade with
// distance. Uses a simple perspective projection — no Three.js dependency.

interface Point {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
}

const POINT_COUNT = 60
const MAX_DIST = 160
const PERSPECTIVE = 800

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const n = parseInt(hex.replace('#', ''), 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

function getAccentColor(): { r: number; g: number; b: number } {
  if (typeof window === 'undefined') return { r: 196, g: 87, b: 6 }
  const dark = document.documentElement.classList.contains('dark')
  return dark
    ? hexToRgb(getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#e66702')
    : hexToRgb(getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#c45706')
}

function initPoints(w: number, h: number): Point[] {
  return Array.from({ length: POINT_COUNT }, () => ({
    x: (Math.random() - 0.5) * w * 1.2,
    y: (Math.random() - 0.5) * h * 1.2,
    z: (Math.random() - 0.5) * 400,
    vx: (Math.random() - 0.5) * 0.15,
    vy: (Math.random() - 0.5) * 0.15,
    vz: (Math.random() - 0.5) * 0.1,
  }))
}

function project(x: number, y: number, z: number, w: number, h: number) {
  const scale = PERSPECTIVE / (PERSPECTIVE + z)
  return { sx: w / 2 + x * scale, sy: h / 2 + y * scale, scale }
}

export function Background3D({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf: number
    let w = 0
    let h = 0
    let points: Point[] = []

    function resize() {
      const dpr = window.devicePixelRatio || 1
      const rect = canvas!.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas!.width = w * dpr
      canvas!.height = h * dpr
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (points.length === 0) points = initPoints(w, h)
    }

    function draw() {
      const accent = getAccentColor()
      ctx!.clearRect(0, 0, w, h)

      // Move points
      for (const p of points) {
        p.x += p.vx
        p.y += p.vy
        p.z += p.vz
        if (p.x < -w * 0.7 || p.x > w * 0.7) p.vx *= -1
        if (p.y < -h * 0.7 || p.y > h * 0.7) p.vy *= -1
        if (p.z < -200 || p.z > 200) p.vz *= -1
      }

      // Project
      const projected = points.map(p => ({
        ...p,
        ...project(p.x, p.y, p.z, w, h),
      }))

      // Sort by z for correct layering
      projected.sort((a, b) => b.z - a.z)

      // Draw connections
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i]
          const b = projected[j]
          const dx = a.sx - b.sx
          const dy = a.sy - b.sy
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist > MAX_DIST) continue

          const alpha = (1 - dist / MAX_DIST) * 0.15 * Math.min(a.scale, b.scale)
          ctx!.beginPath()
          ctx!.moveTo(a.sx, a.sy)
          ctx!.lineTo(b.sx, b.sy)
          ctx!.strokeStyle = `rgba(${accent.r}, ${accent.g}, ${accent.b}, ${alpha})`
          ctx!.lineWidth = 0.5
          ctx!.stroke()
        }
      }

      // Draw points
      for (const p of projected) {
        const radius = 1.5 * p.scale
        const alpha = 0.25 + 0.3 * p.scale
        ctx!.beginPath()
        ctx!.arc(p.sx, p.sy, radius, 0, Math.PI * 2)
        ctx!.fillStyle = `rgba(${accent.r}, ${accent.g}, ${accent.b}, ${alpha})`
        ctx!.fill()
      }

      raf = requestAnimationFrame(draw)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    />
  )
}
