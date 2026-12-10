import { useEffect, type RefObject } from 'react'

export const pageColors = {
  ink: '#0b0a08',
  ink2: '#181410',
  violet: '#21192b',
  violetDeep: '#19131d',
  red: '#2b1518',
  plum: '#21192b',
  umber: '#23180f',
  brass: '#c99b58',
  cream: '#ebe4d8',
} as const

export type PageColor = (typeof pageColors)[keyof typeof pageColors]

let current = ''

/** Synchronize the surfaces sampled by Safari and the suggestion used by Chrome. */
export function setPageColor(color: string) {
  if (color === current) return
  current = color
  document.documentElement.style.setProperty('--page', color)
  document.documentElement.style.backgroundColor = color
  document.body.style.backgroundColor = color
  const light = color === pageColors.cream || color === pageColors.brass
  document.documentElement.style.setProperty('--nav-ink', light ? pageColors.ink : '#f1eadf')
  document.documentElement.style.setProperty('--nav-rule', light ? 'rgba(12,10,18,.18)' : 'rgba(241,234,223,.18)')
  document.documentElement.dataset.pageTone = light ? 'light' : 'dark'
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
