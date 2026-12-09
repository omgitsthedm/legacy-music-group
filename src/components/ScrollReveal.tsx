import { useEffect, useRef, type ReactNode } from 'react'
import { reducedMotion } from '../lib/motion'

interface ScrollRevealProps {
  children: ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right'
}

/**
 * A short settle as a block enters the viewport: opacity and transform only.
 * Content is never hidden when motion is reduced, and a block of any height
 * reveals as soon as its top edge is inside the viewport.
 */
export default function ScrollReveal({ children, className = '', delay = 0, direction = 'up' }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reducedMotion()) return

    el.style.opacity = '0'
    el.style.transform = {
      up: 'translateY(18px)',
      down: 'translateY(-18px)',
      left: 'translateX(18px)',
      right: 'translateX(-18px)',
    }[direction]
    el.style.transition = `opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.style.opacity = '1'
            el.style.transform = 'translate(0, 0)'
            observer.unobserve(el)
          }
        })
      },
      { threshold: 0, rootMargin: '0px 0px -8% 0px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [delay, direction])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
