import { useEffect, type RefObject } from 'react'

export const pageColors = {
  ink: '#0c0a12',
  ink2: '#15111c',
  violet: '#2a1657',
  violetDeep: '#170b32',
  red: '#4a0d13',
  plum: '#3a1540',
  cream: '#f2e9da',
} as const

export type PageColor = (typeof pageColors)[keyof typeof pageColors]

let current = ''

/** Paint the page and the browser chrome one colour. */
export function setPageColor(color: string) {
  if (color === current) return
  current = color
  document.documentElement.style.setProperty('--page', color)
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.name = 'theme-color'
    document.head.appendChild(meta)
  }
  meta.content = color
}

/** A page declares its colour on mount and hands the ink back on unmount. */
export function usePageColor(color: string = pageColors.ink) {
  useEffect(() => {
    setPageColor(color)
    return () => setPageColor(pageColors.ink)
  }, [color])
}

/** A section takes the page with it while it is the one mostly on screen. */
export function useSectionColor(ref: RefObject<HTMLElement | null>, color: string) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setPageColor(color)
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, color])
}
