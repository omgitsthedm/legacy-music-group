import { useEffect, type RefObject } from 'react'
import { onMotionChange, reducedMotion } from './motion'
import { pageColors, setPageColor } from './page-theme'


/** Themes follow the section immediately below the header, including reverse scrolling. */
export function useStudioScenes(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const scenes = Array.from(root.querySelectorAll<HTMLElement>('[data-scene-color]'))
    let frame = 0
    const paint = () => {
      frame = 0
      let active: HTMLElement | undefined
      for (const scene of scenes) {
        const box = scene.getBoundingClientRect()
        if (box.top <= 82 && box.bottom > 82) active = scene
      }
      setPageColor(active?.dataset.sceneColor || pageColors.ink)
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(paint) }
    const changes = new MutationObserver(request)
    scenes.forEach(scene => changes.observe(scene, { attributes: true, attributeFilter: ['data-scene-color'] }))
    paint()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      changes.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      setPageColor(pageColors.ink)
    }
  }, [ref])
}

/** A restrained independent photograph movement. Content stays visible throughout. */
export function useStudioHero(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current
    if (!root) return
    let context: { revert: () => void } | undefined
    const media = window.matchMedia('(min-width: 900px) and (pointer: fine)')
    let generation = 0
    const setup = () => {
      const ticket = ++generation
      context?.revert()
      context = undefined
      if (reducedMotion() || !media.matches) return
      void import('./desktop-motion').then(({ gsap, ScrollTrigger }) => {
        if (ticket !== generation || reducedMotion() || !media.matches) return
        context = gsap.context(() => {
          const timeline = gsap.timeline({ scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true } })
          timeline.fromTo('.record-hero-photo', { scale: 1.08, yPercent: 0 }, { scale: 1, yPercent: 4, ease: 'none' }, 0)
          timeline.to('.record-hero-copy', { y: -30, ease: 'none' }, 0)
        }, root)
        ScrollTrigger.refresh()
      }).catch(() => { /* Native scrolling and visible content remain usable. */ })
    }
    setup()
    const off = onMotionChange(setup)
    media.addEventListener('change', setup)
    return () => { generation++; off(); media.removeEventListener('change', setup); context?.revert() }
  }, [ref])
}
