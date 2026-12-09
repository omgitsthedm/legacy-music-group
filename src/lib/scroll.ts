import type Lenis from 'lenis'

let current: Lenis | null = null

export function setLenis(lenis: Lenis | null) {
  current = lenis
}

/** Jump to the top on a route change, through Lenis when it is driving. */
export function scrollToTop() {
  if (current) current.scrollTo(0, { immediate: true })
  window.scrollTo(0, 0)
}
