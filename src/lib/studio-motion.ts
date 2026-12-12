import { useEffect, type RefObject } from 'react'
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
      setPageColor(active?.dataset.sceneColor || pageColors.linen)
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
      setPageColor(pageColors.linen)
    }
  }, [ref])
}
