import { useCallback, useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  opacity: number
  color: string
}

const COLORS = [
  'rgba(34, 211, 238, ',   // neon cyan
  'rgba(139, 92, 246, ',   // neon purple
  'rgba(59, 130, 246, ',   // neon blue
  'rgba(34, 211, 238, ',   // more cyan
]

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const mouseRef = useRef({ x: -1000, y: -1000 })
  const animRef = useRef<number>(0)

  const initParticles = useCallback((width: number, height: number) => {
    const count = Math.min(80, Math.floor((width * height) / 12000))
    particlesRef.current = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      size: Math.random() * 2 + 1,
      opacity: Math.random() * 0.6 + 0.2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }))
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      initParticles(canvas.width, canvas.height)
    }

    resize()
    window.addEventListener('resize', resize)

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('mousemove', onMouseMove)

    const draw = () => {
      if (!canvas || !ctx) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const particles = particlesRef.current
      const mouse = mouseRef.current

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 120) {
            ctx.beginPath()
            ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - dist / 120) * 0.15})`
            ctx.lineWidth = 0.5
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.stroke()
          }
        }

        // Mouse interaction
        const mdx = particles[i].x - mouse.x
        const mdy = particles[i].y - mouse.y
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy)
        if (mdist < 150) {
          const force = (150 - mdist) / 150
          particles[i].vx += (mdx / mdist) * force * 0.1
          particles[i].vy += (mdy / mdist) * force * 0.1
          // Draw mouse connection
          ctx.beginPath()
          ctx.strokeStyle = `rgba(34, 211, 238, ${force * 0.4})`
          ctx.lineWidth = 0.8
          ctx.moveTo(particles[i].x, particles[i].y)
          ctx.lineTo(mouse.x, mouse.y)
          ctx.stroke()
        }

        // Update position
        particles[i].x += particles[i].vx
        particles[i].y += particles[i].vy

        // Dampen velocity
        particles[i].vx *= 0.99
        particles[i].vy *= 0.99

        // Wrap around edges
        if (particles[i].x < 0) particles[i].x = canvas.width
        if (particles[i].x > canvas.width) particles[i].x = 0
        if (particles[i].y < 0) particles[i].y = canvas.height
        if (particles[i].y > canvas.height) particles[i].y = 0

        // Draw particle
        ctx.beginPath()
        ctx.arc(particles[i].x, particles[i].y, particles[i].size, 0, Math.PI * 2)

        // Glow effect
        const grd = ctx.createRadialGradient(
          particles[i].x, particles[i].y, 0,
          particles[i].x, particles[i].y, particles[i].size * 3
        )
        grd.addColorStop(0, particles[i].color + particles[i].opacity + ')')
        grd.addColorStop(1, particles[i].color + '0)')
        ctx.fillStyle = grd
        ctx.fill()
      }

      animRef.current = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseMove)
    }
  }, [initParticles])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.7 }}
    />
  )
}
