import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { onMotionChange, reducedMotion } from '../lib/motion'
import { setLenis } from '../lib/scroll'

/** Desktop-only enhancement: GSAP and Lenis share one ticker. Touch, narrow
 * screens and reduced motion keep native scrolling and download no engine. */
export default function SmoothScroll() {
  const { pathname } = useLocation()
  useEffect(() => {
    // The analog experience uses native scroll + CSS sticky/view timelines.
    // A second scroll driver fights browser focus scrolling and section links.
    if (pathname === '/') return
    let cleanup: (() => void) | undefined
    let generation = 0
    const media = window.matchMedia('(min-width: 900px) and (pointer: fine)')
    const sync = () => {
      const ticket = ++generation
      cleanup?.()
      cleanup = undefined
      if (reducedMotion() || !media.matches) return
      void import('../lib/desktop-motion').then(({ Lenis, gsap, ScrollTrigger }) => {
        if (ticket !== generation || reducedMotion() || !media.matches) return
        const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true })
        lenis.on('scroll', ScrollTrigger.update)
        const tick = (time: number) => lenis.raf(time * 1000)
        gsap.ticker.add(tick)
        gsap.ticker.lagSmoothing(0)
        setLenis(lenis)
        cleanup = () => { gsap.ticker.remove(tick); lenis.destroy(); setLenis(null) }
      }).catch(() => { /* Native scroll remains available if an enhancement fails. */ })
    }
    sync()
    const off = onMotionChange(sync)
    media.addEventListener('change', sync)
    return () => { generation++; off(); media.removeEventListener('change', sync); cleanup?.() }
  }, [pathname])
  return null
}
