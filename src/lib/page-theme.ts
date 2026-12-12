import { useEffect, type RefObject } from 'react'

/** Colors drawn from cloth, wood and metal rather than the studio's colored lights. */
export const pageColors = {
  linen: '#f1e5cd',
  plum: '#523444',
  oat: '#e1d5bd',
  sage: '#d5d6bd',
  sand: '#e7d4b1',
  biscuit: '#e8d8bc',
  clay: '#d9a487',
  ivory: '#f8f1e3',
  brass: '#b8793b',
  walnut: '#342b24',
} as const
export type PageColor = (typeof pageColors)[keyof typeof pageColors]
let current = ''

/** Keep the browser sampling surfaces and the readable navigation color together. */
export function setPageColor(color: string) {
  if (color === current) return
  current = color
  document.documentElement.style.setProperty('--page', color)
  document.documentElement.style.backgroundColor = color
  document.body.style.backgroundColor = color
  const rgb = color.replace('#', '').match(/.{2}/g)?.map(c => parseInt(c, 16)) ?? [0, 0, 0]
  const light = (rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722) > 148
  document.documentElement.style.setProperty('--nav-ink', light ? pageColors.walnut : '#f8f1e3')
  document.documentElement.style.setProperty('--nav-rule', light ? '#342b2430' : '#f8f1e330')
  document.documentElement.dataset.pageTone = light ? 'light' : 'dark'
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; document.head.appendChild(meta) }
  meta.content = color
}
export function usePageColor(color: string = pageColors.linen) {
  useEffect(() => { setPageColor(color); return () => setPageColor(pageColors.linen) }, [color])
}
export function useSectionColor(ref: RefObject<HTMLElement | null>, color: string) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setPageColor(color)
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, color])
}
