import { onMotionChange, reducedMotion } from './motion'

type Network = EventTarget & { saveData?: boolean }

// React 19 callback ref. Keep the server-rendered image and its responsive sources.
// Only intervenes below the fold. No scroll listener or animation loop.
export function preparePhotos(root: HTMLDivElement | null) {
  if (!root || !('IntersectionObserver' in window)) return
  const network = (navigator as Navigator & { connection?: Network }).connection
  const native = CSS.supports('animation-timeline: view()') &&
    CSS.supports('animation-range: entry 0% entry 60%')
  const candidates = root.querySelectorAll<HTMLImageElement>(
    'img.brand-photo[loading="lazy"], .rack-plane img, .room-camera img[loading="lazy"]'
  )
  if (!candidates.length) return
  let clear = () => {}
  function sync() {
    clear()
    if (reducedMotion() || network?.saveData) return
    const height = document.documentElement.clientHeight
    const photos = Array.from(candidates).filter(img => {
      const box = img.getBoundingClientRect()
      return box.width && box.top >= height && !img.closest('dialog')
    })
    let active = true
    // Older engines get one dissolve on arrival. A fast jump that outruns
    // the download uses the same transition, even on a view-timeline browser.
    const enter = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        const img = entry.target as HTMLImageElement
        img.dataset.photoEntry = 'dissolve'
        enter.unobserve(img)
      }
    })
    const prepare = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const img = entry.target as HTMLImageElement
        prepare.unobserve(img)
        img.loading = 'eager'
        const ready = () => {
          if (!active || !img.isConnected) return
          if (!img.naturalWidth) { delete img.dataset.photoEntry; return }
          if (img.getBoundingClientRect().top < document.documentElement.clientHeight) {
            img.dataset.photoEntry = 'dissolve'
          } else if (native) {
            img.dataset.photoEntry = 'scroll'
          } else enter.observe(img)
        }
        img.addEventListener('error', ready, { once:true, signal: controller.signal })
        const decode = () => img.decode ? img.decode().then(ready, ready) : ready()
        if (img.complete) void decode()
        else img.addEventListener('load', decode, { once:true, signal:controller.signal })
      }
    }, { rootMargin: Math.round(height * 2) + 'px 0px' })
    const controller = new AbortController()
    for (const img of photos) {
      img.dataset.photoEntry = 'waiting'
      prepare.observe(img)
    }
    clear = () => {
      active = false
      controller.abort()
      prepare.disconnect()
      enter.disconnect()
      for (const img of photos) delete img.dataset.photoEntry
    }
  }
  sync()
  const off = onMotionChange(sync)
  network?.addEventListener?.('change',sync)
  return () => { clear(); off(); network?.removeEventListener?.('change',sync) }
}
