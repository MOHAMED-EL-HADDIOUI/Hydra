import { useRef, useEffect } from 'react'

// Ultra-Modern 3D Background Engine with Mouse Parallax & Dynamic Shading
interface Point {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  baseRadius?: number
  hue?: number
  pulseSpeed?: number
  phase?: number
}

export interface Background3DProps {
  className?: string
  variant?: 'constellation' | 'particles' | 'waves' | 'grid' | 'gradient-mesh' | 'quantum-nebula'
  intensity?: 'low' | 'medium' | 'high'
}

const POINT_COUNT = 90
const MAX_DIST = 200
const PERSPECTIVE = 850

function getAccentColor(): { r: number; g: number; b: number } {
  if (typeof window === 'undefined') return { r: 99, g: 102, b: 241 }
  const dark = document.documentElement.classList.contains('dark')
  return dark
    ? { r: 129, g: 140, b: 248 } // Lighter indigo for dark mode
    : { r: 79, g: 70, b: 229 } // Deep indigo for light mode
}

function initPoints(w: number, h: number, count: number): Point[] {
  return Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * w * 1.3,
    y: (Math.random() - 0.5) * h * 1.3,
    z: (Math.random() - 0.5) * 450,
    vx: (Math.random() - 0.5) * 0.25,
    vy: (Math.random() - 0.5) * 0.25,
    vz: (Math.random() - 0.5) * 0.15,
    baseRadius: Math.random() * 2 + 1,
    hue: Math.random() * 80 + 210, // Electric blue to purple range
    pulseSpeed: Math.random() * 0.04 + 0.01,
    phase: Math.random() * Math.PI * 2,
  }))
}

function project(x: number, y: number, z: number, w: number, h: number, mouseX: number, mouseY: number) {
  // Parallax shift based on mouse relative to center
  const px = x + (mouseX - w / 2) * 0.06 * (z / 300)
  const py = y + (mouseY - h / 2) * 0.06 * (z / 300)
  const scale = PERSPECTIVE / (PERSPECTIVE + z)
  return { sx: w / 2 + px * scale, sy: h / 2 + py * scale, scale }
}

export function Background3D({
  className,
  variant = 'constellation',
  intensity = 'medium',
}: Background3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mousePos = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf: number
    let w = 0
    let h = 0
    let time = 0
    let points: Point[] = []

    const intensityMap = { low: 0.5, medium: 1, high: 1.6 }
    const multiplier = intensityMap[intensity]

    function handleMouseMove(e: MouseEvent) {
      const rect = canvas!.getBoundingClientRect()
      mousePos.current.targetX = e.clientX - rect.left
      mousePos.current.targetY = e.clientY - rect.top
    }

    function resize() {
      const dpr = window.devicePixelRatio || 1
      const rect = canvas!.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas!.width = w * dpr
      canvas!.height = h * dpr
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (mousePos.current.x === 0 && mousePos.current.y === 0) {
        mousePos.current.x = w / 2
        mousePos.current.y = h / 2
        mousePos.current.targetX = w / 2
        mousePos.current.targetY = h / 2
      }
      points = initPoints(w, h, Math.floor(POINT_COUNT * multiplier))
    }

    // Smooth mouse position interpolation (spring effect)
    function updateMouse() {
      mousePos.current.x += (mousePos.current.targetX - mousePos.current.x) * 0.05
      mousePos.current.y += (mousePos.current.targetY - mousePos.current.y) * 0.05
    }

    // 1. Constellation Variant
    function drawConstellation() {
      const accent = getAccentColor()
      ctx!.clearRect(0, 0, w, h)
      updateMouse()

      for (const p of points) {
        p.x += p.vx
        p.y += p.vy
        p.z += p.vz
        if (p.x < -w * 0.7 || p.x > w * 0.7) p.vx *= -1
        if (p.y < -h * 0.7 || p.y > h * 0.7) p.vy *= -1
        if (p.z < -250 || p.z > 250) p.vz *= -1
      }

      const projected = points.map((p) => ({
        ...p,
        ...project(p.x, p.y, p.z, w, h, mousePos.current.x, mousePos.current.y),
      }))

      projected.sort((a, b) => b.z - a.z)

      // Dynamic connections
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i]
          const b = projected[j]
          const dx = a.sx - b.sx
          const dy = a.sy - b.sy
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist > MAX_DIST) continue

          const alpha = (1 - dist / MAX_DIST) * 0.22 * Math.min(a.scale, b.scale) * multiplier
          const gradient = ctx!.createLinearGradient(a.sx, a.sy, b.sx, b.sy)
          gradient.addColorStop(0, `rgba(${accent.r}, ${accent.g}, ${accent.b}, ${alpha})`)
          gradient.addColorStop(0.5, `rgba(${accent.r + 30}, ${accent.g + 20}, ${accent.b + 50}, ${alpha * 1.3})`)
          gradient.addColorStop(1, `rgba(${accent.r}, ${accent.g}, ${accent.b}, ${alpha})`)

          ctx!.beginPath()
          ctx!.moveTo(a.sx, a.sy)
          ctx!.lineTo(b.sx, b.sy)
          ctx!.strokeStyle = gradient
          ctx!.lineWidth = 0.9 * a.scale
          ctx!.stroke()
        }
      }

      // Render glowing nodes
      for (const p of projected) {
        const pulse = 1 + Math.sin(time * (p.pulseSpeed || 0.02) + (p.phase || 0)) * 0.25
        const radius = (p.baseRadius || 1.5) * p.scale * pulse
        const alpha = (0.35 + 0.45 * p.scale) * multiplier

        const gradient = ctx!.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, radius * 3)
        gradient.addColorStop(0, `rgba(${accent.r}, ${accent.g}, ${accent.b}, ${alpha})`)
        gradient.addColorStop(0.4, `rgba(${accent.r + 40}, ${accent.g + 30}, ${accent.b + 60}, ${alpha * 0.6})`)
        gradient.addColorStop(1, `rgba(${accent.r}, ${accent.g}, ${accent.b}, 0)`)

        ctx!.beginPath()
        ctx!.arc(p.sx, p.sy, radius * 3, 0, Math.PI * 2)
        ctx!.fillStyle = gradient
        ctx!.fill()
      }

      time++
      raf = requestAnimationFrame(drawConstellation)
    }

    // 2. Quantum Nebula Variant (NEW)
    function drawQuantumNebula() {
      ctx!.clearRect(0, 0, w, h)
      updateMouse()

      const accent = getAccentColor()
      const mx = mousePos.current.x
      const my = mousePos.current.y

      // Ambient radial light following mouse
      const mouseGlow = ctx!.createRadialGradient(mx, my, 0, mx, my, 400 * multiplier)
      mouseGlow.addColorStop(0, `rgba(${accent.r}, ${accent.g}, ${accent.b}, 0.12)`)
      mouseGlow.addColorStop(0.5, `rgba(168, 85, 247, 0.05)`)
      mouseGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx!.fillStyle = mouseGlow
      ctx!.fillRect(0, 0, w, h)

      for (const p of points) {
        p.z -= p.vz * 1.5
        if (p.z <= -300) p.z = 300

        const { sx, sy, scale } = project(p.x, p.y, p.z, w, h, mx, my)
        const size = scale * 6 * multiplier
        const alpha = (0.2 + 0.6 * scale) * multiplier

        const grad = ctx!.createRadialGradient(sx, sy, 0, sx, sy, size * 2.5)
        grad.addColorStop(0, `hsla(${p.hue}, 85%, 68%, ${alpha})`)
        grad.addColorStop(0.5, `hsla(${p.hue! + 30}, 75%, 60%, ${alpha * 0.4})`)
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)')

        ctx!.beginPath()
        ctx!.arc(sx, sy, size * 2.5, 0, Math.PI * 2)
        ctx!.fillStyle = grad
        ctx!.fill()
      }

      time++
      raf = requestAnimationFrame(drawQuantumNebula)
    }

    // 3. Particles Variant
    function drawParticles() {
      ctx!.clearRect(0, 0, w, h)
      updateMouse()

      for (const p of points) {
        p.z -= p.vz * 2.2
        if (p.z <= 0) {
          p.z = 1000
          p.x = (Math.random() - 0.5) * w * 1.5
          p.y = (Math.random() - 0.5) * h * 1.5
        }

        const { sx, sy, scale } = project(p.x, p.y, p.z, w, h, mousePos.current.x, mousePos.current.y)
        const size = scale * 4.5 * multiplier

        const gradient = ctx!.createRadialGradient(sx, sy, 0, sx, sy, size * 2.2)
        gradient.addColorStop(0, `hsla(${p.hue}, 80%, 70%, ${scale * 0.85 * multiplier})`)
        gradient.addColorStop(0.5, `hsla(${p.hue}, 70%, 60%, ${scale * 0.35 * multiplier})`)
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')

        ctx!.fillStyle = gradient
        ctx!.beginPath()
        ctx!.arc(sx, sy, size * 2.2, 0, Math.PI * 2)
        ctx!.fill()
      }

      time++
      raf = requestAnimationFrame(drawParticles)
    }

    // 4. Waves Variant
    function drawWaves() {
      ctx!.clearRect(0, 0, w, h)
      updateMouse()

      const waves = 7
      const amplitude = 55 * multiplier
      const frequency = 0.0018
      const mouseFactor = (mousePos.current.y - h / 2) * 0.05

      for (let i = 0; i < waves; i++) {
        ctx!.beginPath()
        ctx!.strokeStyle = `hsla(${220 + i * 16}, 75%, 62%, ${(0.14 - i * 0.016) * multiplier})`
        ctx!.lineWidth = 2.2 - i * 0.2

        for (let x = 0; x < w; x += 4) {
          const y =
            h / 2 +
            mouseFactor +
            Math.sin(x * frequency + time * 0.009 + i * 0.55) * amplitude +
            Math.sin(x * frequency * 2.2 + time * 0.014 + i) * (amplitude * 0.45)

          if (x === 0) ctx!.moveTo(x, y)
          else ctx!.lineTo(x, y)
        }

        ctx!.stroke()
      }

      time++
      raf = requestAnimationFrame(drawWaves)
    }

    // 5. Grid Variant
    function drawGrid() {
      ctx!.clearRect(0, 0, w, h)
      updateMouse()

      const gridSize = 65
      const perspective = 650
      const accent = getAccentColor()
      const mx = (mousePos.current.x - w / 2) * 0.1

      ctx!.strokeStyle = `rgba(${accent.r}, ${accent.g}, ${accent.b}, ${0.16 * multiplier})`
      ctx!.lineWidth = 1

      for (let z = -400; z < 600; z += gridSize) {
        const zOff = (z + time * 1.1) % 1000
        if (zOff <= 0) continue

        const scale = perspective / (perspective + zOff)
        const sy = h / 2 + 120 * scale
        const alpha = (1 - zOff / 1000) * 0.25 * multiplier

        ctx!.strokeStyle = `rgba(${accent.r}, ${accent.g}, ${accent.b}, ${alpha})`
        ctx!.beginPath()
        ctx!.moveTo(0 + mx * scale, sy)
        ctx!.lineTo(w + mx * scale, sy)
        ctx!.stroke()
      }

      // Vertical motion lines
      for (let x = -600; x < 600; x += gridSize) {
        ctx!.beginPath()
        const scaleNear = perspective / perspective
        const scaleFar = perspective / (perspective + 800)

        const sx1 = w / 2 + (x + mx) * scaleNear
        const sy1 = h
        const sx2 = w / 2 + (x + mx) * scaleFar
        const sy2 = h / 2 + 120 * scaleFar

        ctx!.strokeStyle = `rgba(${accent.r}, ${accent.g}, ${accent.b}, ${0.08 * multiplier})`
        ctx!.moveTo(sx1, sy1)
        ctx!.lineTo(sx2, sy2)
        ctx!.stroke()
      }

      time++
      raf = requestAnimationFrame(drawGrid)
    }

    // 6. Gradient Mesh Variant
    function drawGradientMesh() {
      ctx!.clearRect(0, 0, w, h)
      updateMouse()

      const mx = (mousePos.current.x - w / 2) * 0.15
      const my = (mousePos.current.y - h / 2) * 0.15

      const gradients = [
        { x: w * 0.25 + mx, y: h * 0.3 + my, color: `rgba(99, 102, 241, ${0.15 * multiplier})` },
        { x: w * 0.75 - mx, y: h * 0.6 + my, color: `rgba(168, 85, 247, ${0.12 * multiplier})` },
        { x: w * 0.5 + mx, y: h * 0.85 - my, color: `rgba(59, 130, 246, ${0.1 * multiplier})` },
      ]

      gradients.forEach((grad, i) => {
        const offsetX = Math.sin(time * 0.0006 + i * 1.5) * 140
        const offsetY = Math.cos(time * 0.0005 + i * 1.2) * 110

        const gradient = ctx!.createRadialGradient(
          grad.x + offsetX,
          grad.y + offsetY,
          0,
          grad.x + offsetX,
          grad.y + offsetY,
          480 * multiplier
        )

        gradient.addColorStop(0, grad.color)
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')

        ctx!.fillStyle = gradient
        ctx!.fillRect(0, 0, w, h)
      })

      time++
      raf = requestAnimationFrame(drawGradientMesh)
    }

    resize()
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('resize', resize)

    switch (variant) {
      case 'quantum-nebula':
        points = initPoints(w, h, Math.floor(70 * multiplier))
        drawQuantumNebula()
        break
      case 'particles':
        points = initPoints(w, h, Math.floor(130 * multiplier))
        drawParticles()
        break
      case 'waves':
        drawWaves()
        break
      case 'grid':
        drawGrid()
        break
      case 'gradient-mesh':
        drawGradientMesh()
        break
      case 'constellation':
      default:
        drawConstellation()
        break
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', resize)
    }
  }, [variant, intensity])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: -10,
      }}
    />
  )
}
