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
    const dotCount = 70 // Slightly more dots for a richer effect
    const connectionDistance = 200 // Increased connection distance
    const dots = []
    const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary') || 'rgba(99, 102, 241, 0.15)'
    const secondaryColor = getComputedStyle(document.documentElement).getPropertyValue('--secondary') || 'rgba(79, 70, 229, 0.1)'
    const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent') || 'rgba(236, 72, 153, 0.1)'
    
    // Mouse position for interactive effects
    let mouseX = width / 2
    let mouseY = height / 2
    const mouseRadius = 250 // Increased mouse influence radius
    
    // Create dots with varying properties
    for (let i = 0; i < dotCount; i++) {
      const size = Math.random() * 2.5 + 0.5 // Slightly larger dots
      const speed = Math.random() * 0.4 + 0.1 // Slightly faster movement
      
      // Choose color with more variety (including accent color)
      let dotColor;
      const colorRand = Math.random();
      if (colorRand < 0.4) {
        dotColor = primaryColor;
      } else if (colorRand < 0.8) {
        dotColor = secondaryColor;
      } else {
        dotColor = accentColor;
      }
      
      dots.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: size,
        vx: Math.random() * speed - speed / 2,
        vy: Math.random() * speed - speed / 2,
        // Enhanced properties for visual appeal
        color: dotColor,
        alpha: Math.random() * 0.08 + 0.02, // Slightly more visible
        // Enhanced pulsing effect
        pulseSpeed: Math.random() * 0.03 + 0.01,
        pulseDirection: 1,
        originalRadius: size,
        // Add slight rotation to connections
        angle: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.001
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
        
        // Enhanced mouse interaction with attraction/repulsion effect
        const dx = mouseX - dot.x
        const dy = mouseY - dot.y
        const distance = Math.sqrt(dx * dx + dy * dy)
        
        if (distance < mouseRadius) {
          const angle = Math.atan2(dy, dx)
          const force = (mouseRadius - distance) / mouseRadius
          
          // Create a more dynamic effect - dots near the edge of the mouse radius are attracted,
          // while dots very close to the mouse are repelled
          if (distance > mouseRadius * 0.7) {
            // Attraction effect for dots at the periphery
            dot.vx += Math.cos(angle) * force * 0.03
            dot.vy += Math.sin(angle) * force * 0.03
            // Increase pulse speed temporarily when influenced
            dot.pulseSpeed = Math.min(dot.pulseSpeed * 1.05, 0.05)
          } else {
            // Repulsion effect for dots close to the mouse
            dot.vx -= Math.cos(angle) * force * 0.08
            dot.vy -= Math.sin(angle) * force * 0.08
            // Increase radius temporarily when close to mouse
            dot.radius = dot.originalRadius * (1 + force * 0.5)
          }
          
          // Add a slight rotation based on mouse movement
          dot.angle += force * dot.rotationSpeed * 2
        } else {
          // Gradually return to original pulse speed when not influenced by mouse
          dot.pulseSpeed = dot.pulseSpeed * 0.99 + (Math.random() * 0.03 + 0.01) * 0.01
          // Gradually return to original radius
          dot.radius = dot.radius * 0.95 + dot.originalRadius * 0.05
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
            // Enhanced connection with varying width and better gradient
            ctx.beginPath()
            ctx.moveTo(dot.x, dot.y)
            ctx.lineTo(otherDot.x, otherDot.y)
            
            // Calculate if this connection is close to the mouse
            const connectionCenterX = (dot.x + otherDot.x) / 2
            const connectionCenterY = (dot.y + otherDot.y) / 2
            const mouseDistToConnection = Math.sqrt(
              Math.pow(mouseX - connectionCenterX, 2) + 
              Math.pow(mouseY - connectionCenterY, 2)
            )
            
            // Dynamic opacity based on mouse proximity and connection distance
            const baseOpacity = 1 - (distance / connectionDistance)
            let mouseInfluence = 0
            
            if (mouseDistToConnection < mouseRadius) {
              mouseInfluence = 1 - (mouseDistToConnection / mouseRadius)
            }
            
            // Create gradient line between dots with enhanced colors
            const gradient = ctx.createLinearGradient(dot.x, dot.y, otherDot.x, otherDot.y)
            
            // Determine gradient color based on dot colors and mouse influence
            if (mouseInfluence > 0.3) {
              // Create a glowing effect when mouse is near
              gradient.addColorStop(0, `rgba(255, 255, 255, ${(baseOpacity * 0.08) + (mouseInfluence * 0.1)})`)
              gradient.addColorStop(0.5, `rgba(200, 220, 255, ${(baseOpacity * 0.12) + (mouseInfluence * 0.15)})`)
              gradient.addColorStop(1, `rgba(255, 255, 255, ${(baseOpacity * 0.08) + (mouseInfluence * 0.1)})`)
            } else {
              // Normal state
              gradient.addColorStop(0, `rgba(255, 255, 255, ${baseOpacity * 0.06})`)
              gradient.addColorStop(1, `rgba(255, 255, 255, ${baseOpacity * 0.03})`)
            }
            
            // Dynamic line width based on mouse proximity
            ctx.strokeStyle = gradient
            ctx.lineWidth = 0.5 + (mouseInfluence * 1)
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
      className="fixed inset-0 w-full h-full pointer-events-none -z-20 opacity-40 transition-opacity duration-1000"
      style={{ filter: 'blur(0.8px)' }}
    />
  )
}
