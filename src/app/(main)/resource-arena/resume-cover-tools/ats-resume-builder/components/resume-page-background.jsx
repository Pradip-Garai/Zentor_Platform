"use client"

import { useEffect, useRef } from 'react'

export function ResumePageBackground() {
  const canvasRef = useRef(null)
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const width = canvas.width = window.innerWidth
    const height = canvas.height = window.innerHeight
    
    // Configuration
    const dotCount = 60
    const connectionDistance = 180
    const dots = []
    const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary') || 'rgba(99, 102, 241, 0.15)'
    const secondaryColor = getComputedStyle(document.documentElement).getPropertyValue('--secondary') || 'rgba(79, 70, 229, 0.1)'
    
    // Mouse position for interactive effects
    let mouseX = width / 2
    let mouseY = height / 2
    const mouseRadius = 200
    
    // Create dots with varying properties
    for (let i = 0; i < dotCount; i++) {
      const size = Math.random() * 2 + 0.5
      const speed = Math.random() * 0.3 + 0.1
      dots.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: size,
        vx: Math.random() * speed - speed / 2,
        vy: Math.random() * speed - speed / 2,
        // Add properties for color variation
        color: Math.random() > 0.5 ? primaryColor : secondaryColor,
        alpha: Math.random() * 0.05 + 0.02,
        // Add pulsing effect
        pulseSpeed: Math.random() * 0.02 + 0.01,
        pulseDirection: 1,
        originalRadius: size
      })
    }
    
    function animate() {
      requestAnimationFrame(animate)
      ctx.clearRect(0, 0, width, height)
      
      // Update and draw dots
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i]
        
        // Move dot
        dot.x += dot.vx
        dot.y += dot.vy
        
        // Bounce off edges
        if (dot.x < 0 || dot.x > width) dot.vx = -dot.vx
        if (dot.y < 0 || dot.y > height) dot.vy = -dot.vy
        
        // Mouse interaction - repel dots from mouse position
        const dx = mouseX - dot.x
        const dy = mouseY - dot.y
        const distance = Math.sqrt(dx * dx + dy * dy)
        
        if (distance < mouseRadius) {
          const angle = Math.atan2(dy, dx)
          const force = (mouseRadius - distance) / mouseRadius
          
          // Smooth repulsion effect
          dot.vx -= Math.cos(angle) * force * 0.05
          dot.vy -= Math.sin(angle) * force * 0.05
        }
        
        // Add subtle pulsing effect to dots
        if (dot.radius > dot.originalRadius * 1.3 || dot.radius < dot.originalRadius * 0.7) {
          dot.pulseDirection *= -1
        }
        dot.radius += dot.pulseDirection * dot.pulseSpeed
        
        // Draw dot with subtle glow
        ctx.beginPath()
        ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2)
        
        // Create a radial gradient for a subtle glow effect
        const gradient = ctx.createRadialGradient(
          dot.x, dot.y, 0,
          dot.x, dot.y, dot.radius * 2
        )
        gradient.addColorStop(0, `rgba(255, 255, 255, ${dot.alpha * 2})`)
        gradient.addColorStop(1, `rgba(255, 255, 255, 0)`)
        
        ctx.fillStyle = gradient
        ctx.fill()
        
        // Connect dots
        for (let j = i + 1; j < dots.length; j++) {
          const otherDot = dots[j]
          const dx = dot.x - otherDot.x
          const dy = dot.y - otherDot.y
          const distance = Math.sqrt(dx * dx + dy * dy)
          
          if (distance < connectionDistance) {
            ctx.beginPath()
            ctx.moveTo(dot.x, dot.y)
            ctx.lineTo(otherDot.x, otherDot.y)
            
            // Create gradient line between dots
            const gradient = ctx.createLinearGradient(dot.x, dot.y, otherDot.x, otherDot.y)
            const opacity = 1 - (distance / connectionDistance)
            gradient.addColorStop(0, `rgba(255, 255, 255, ${opacity * 0.05})`)
            gradient.addColorStop(1, `rgba(255, 255, 255, ${opacity * 0.02})`)
            
            ctx.strokeStyle = gradient
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }
    }
    
    // Track mouse position
    const handleMouseMove = (e) => {
      mouseX = e.clientX
      mouseY = e.clientY
    }
    
    // Touch support
    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        mouseX = e.touches[0].clientX
        mouseY = e.touches[0].clientY
      }
    }
    
    // Handle resize
    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    
    // Add event listeners
    window.addEventListener('resize', handleResize)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('touchmove', handleTouchMove)
    
    // Start animation
    animate()
    
    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('touchmove', handleTouchMove)
    }
  }, [])
  
  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 w-full h-full pointer-events-none -z-20 opacity-30"
      style={{ filter: 'blur(0.5px)' }}
    />
  )
}
