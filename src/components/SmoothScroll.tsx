import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { onMotionChange, reducedMotion } from '../lib/motion'
import { setLenis } from '../lib/scroll'

gsap.registerPlugin(ScrollTrigger)


/**
 * Weighted scroll shared with GSAP's ticker, so pinned chapters and the
 * scroll position move on one clock. Off when the visitor prefers reduced
 * motion, pressed "Pause motion", or is on a touch device (native scroll is
 * better there).
 */
export default function SmoothScroll() {
  useEffect(() => {
    let lenis: Lenis | null = null
    let tick: ((time: number) => void) | null = null

    const start = () => {
      if (lenis) return
      lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true })
      lenis.on('scroll', ScrollTrigger.update)
      tick = (time: number) => lenis?.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      setLenis(lenis)
    }
    const stop = () => {
      if (!lenis) return
      if (tick) gsap.ticker.remove(tick)
      lenis.destroy()
      lenis = null
      tick = null
      setLenis(null)
    }
    const sync = () => {
      const finePointer = window.matchMedia('(pointer: fine)').matches
      if (!reducedMotion() && finePointer) start()
      else stop()
    }
    sync()
    const off = onMotionChange(sync)
    return () => {
      off()
      stop()
    }
  }, [])

  return null
}
