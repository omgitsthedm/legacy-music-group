import { useEffect, useState } from 'react'

/**
 * One answer to "may this page move?". True when the system prefers reduced
 * motion, or when the visitor pressed "Pause motion" on this site (kept in
 * localStorage and mirrored as data-motion="reduce" on <html>, which the
 * stylesheet reads).
 */
const KEY = 'legacy-motion'
const EVENT = 'legacy-motion-change'

export function pausedByVisitor(): boolean {
  try {
    return window.localStorage.getItem(KEY) === 'reduce'
  } catch {
    return false
  }
}

export function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches || pausedByVisitor()
}

export function applyMotionAttribute() {
  document.documentElement.toggleAttribute('data-motion-paused', pausedByVisitor())
}

export function setMotionPaused(paused: boolean) {
  try {
    if (paused) window.localStorage.setItem(KEY, 'reduce')
    else window.localStorage.removeItem(KEY)
  } catch {
    /* private mode: the choice lasts for this page only */
  }
  applyMotionAttribute()
  window.dispatchEvent(new Event(EVENT))
}

export function useMotionPaused(): [boolean, (paused: boolean) => void] {
  const [paused, setPaused] = useState(() => (typeof window === 'undefined' ? false : pausedByVisitor()))
  useEffect(() => {
    const sync = () => setPaused(pausedByVisitor())
    window.addEventListener(EVENT, sync)
    return () => window.removeEventListener(EVENT, sync)
  }, [])
  return [paused, setMotionPaused]
}

/** Subscribe to both the system setting and the visitor's pause. */
export function onMotionChange(handler: () => void): () => void {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  mq.addEventListener('change', handler)
  window.addEventListener(EVENT, handler)
  return () => {
    mq.removeEventListener('change', handler)
    window.removeEventListener(EVENT, handler)
  }
}
