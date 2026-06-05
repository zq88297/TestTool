import { useEffect, useRef } from 'react'

export default function DynamicBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)
    let animationId

    // 星星
    const stars = Array.from({ length: 150 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.5,
      twinkle: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.03 + 0.01,
    }))

    // 流动极光波浪
    const waves = [
      { y: height * 0.35, amplitude: 60, frequency: 0.003, speed: 0.0008, color: [6, 182, 212], opacity: 0.04 },
      { y: height * 0.55, amplitude: 80, frequency: 0.002, speed: 0.0006, color: [59, 130, 246], opacity: 0.035 },
      { y: height * 0.75, amplitude: 50, frequency: 0.004, speed: 0.001, color: [139, 92, 246], opacity: 0.03 },
    ]

    // 漂浮几何体
    const shapes = Array.from({ length: 12 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 40 + 20,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.006,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      type: Math.random() > 0.5 ? 'hexagon' : 'triangle',
      opacity: Math.random() * 0.15 + 0.08,
    }))

    // 缓慢漂移的大光晕
    const nebulas = [
      { x: width * 0.2, y: height * 0.3, r: 300, color: [6, 182, 212], vx: 0.15, vy: 0.1 },
      { x: width * 0.75, y: height * 0.6, r: 350, color: [99, 102, 241], vx: -0.1, vy: 0.12 },
      { x: width * 0.5, y: height * 0.15, r: 250, color: [139, 92, 246], vx: 0.08, vy: -0.08 },
    ]

    function drawStars(time) {
      stars.forEach(s => {
        s.twinkle += s.speed
        const alpha = 0.4 + Math.sin(s.twinkle) * 0.3 + 0.3
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(200, 220, 255, ${alpha})`
        ctx.fill()
      })
    }

    function drawNebulas(time) {
      nebulas.forEach(n => {
        n.x += n.vx
        n.y += n.vy
        if (n.x < -n.r) n.x = width + n.r
        if (n.x > width + n.r) n.x = -n.r
        if (n.y < -n.r) n.y = height + n.r
        if (n.y > height + n.r) n.y = -n.r

        const pulse = Math.sin(time * 0.0005) * 0.02
        const [r, g, b] = n.color
        const gradient = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r)
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.15 + pulse})`)
        gradient.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, ${0.06 + pulse * 0.5})`)
        gradient.addColorStop(1, 'transparent')
        ctx.fillStyle = gradient
        ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2)
      })
    }

    function drawWaves(time) {
      waves.forEach(w => {
        const [r, g, b] = w.color
        ctx.beginPath()
        ctx.moveTo(0, height)

        for (let x = 0; x <= width; x += 4) {
          const y = w.y + Math.sin(x * w.frequency + time * w.speed) * w.amplitude
            + Math.sin(x * w.frequency * 1.5 + time * w.speed * 0.7) * w.amplitude * 0.4
          ctx.lineTo(x, y)
        }

        ctx.lineTo(width, height)
        ctx.closePath()

        const gradient = ctx.createLinearGradient(0, w.y - w.amplitude, 0, w.y + w.amplitude + 100)
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${w.opacity})`)
        gradient.addColorStop(1, 'transparent')
        ctx.fillStyle = gradient
        ctx.fill()
      })
    }

    function drawShapes(time) {
      shapes.forEach(s => {
        s.x += s.vx
        s.y += s.vy
        s.rotation += s.rotSpeed

        if (s.x < -50) s.x = width + 50
        if (s.x > width + 50) s.x = -50
        if (s.y < -50) s.y = height + 50
        if (s.y > height + 50) s.y = -50

        ctx.save()
        ctx.translate(s.x, s.y)
        ctx.rotate(s.rotation)
        ctx.strokeStyle = `rgba(6, 182, 212, ${s.opacity})`
        ctx.lineWidth = 1

        if (s.type === 'hexagon') {
          ctx.beginPath()
          for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i - Math.PI / 6
            const px = Math.cos(angle) * s.size
            const py = Math.sin(angle) * s.size
            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
          }
          ctx.closePath()
          ctx.stroke()
        } else {
          ctx.beginPath()
          for (let i = 0; i < 3; i++) {
            const angle = (Math.PI * 2 / 3) * i - Math.PI / 2
            const px = Math.cos(angle) * s.size
            const py = Math.sin(angle) * s.size
            i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
          }
          ctx.closePath()
          ctx.stroke()
        }

        ctx.restore()
      })
    }

    function animate(time) {
      ctx.clearRect(0, 0, width, height)
      drawNebulas(time)
      drawWaves(time)
      drawStars(time)
      drawShapes(time)
      animationId = requestAnimationFrame(animate)
    }

    animationId = requestAnimationFrame(animate)

    const handleResize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
      // 重新分布星星
      stars.forEach(s => { s.x = Math.random() * width; s.y = Math.random() * height })
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  )
}
