import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'

/**
 * The booking call to action travels with the visitor. It docks at the bottom
 * once the opening screen has scrolled by and steps aside for the footer.
 * Other fixed elements read --dock-h to sit above it on small screens.
 */
export default function Dock() {
  const [on, setOn] = useState(false)
  const { pathname } = useLocation()
  const hidden = pathname.startsWith('/book') || pathname.startsWith('/studio-admin') || pathname.startsWith('/booking')

  useEffect(() => {
    if (hidden) return
    let pastTop = false
    let footerIn = false
    const update = () => setOn(pastTop && !footerIn)
    const onScroll = () => { pastTop = window.scrollY > window.innerHeight * 0.6; update() }
    const foot = new IntersectionObserver(([entry]) => { footerIn = entry.isIntersecting; update() }, { rootMargin: '0px 0px -10% 0px' })
    const footer = document.querySelector('footer.brand-footer')
    if (footer) foot.observe(footer)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => { window.removeEventListener('scroll', onScroll); foot.disconnect() }
  }, [hidden, pathname])

  useEffect(() => {
    const root = document.documentElement
    const small = window.matchMedia('(max-width: 639px)')
    const apply = () => root.style.setProperty('--dock-h', on && small.matches ? '4.5rem' : '0px')
    apply()
    small.addEventListener('change', apply)
    return () => { small.removeEventListener('change', apply); root.style.setProperty('--dock-h', '0px') }
  }, [on])

  if (hidden) return null

  return (
    <div className={`dock ${on ? 'is-on' : ''}`} aria-hidden={!on}>
      <a href={BOOKING_HANDOFF_URL} tabIndex={on ? 0 : -1} data-legacy-event="booking_start" className="btn-gold btn-press inline-flex min-h-11 items-center gap-2">
        <Mail size={16} aria-hidden="true" /> Email the studio
      </a>
    </div>
  )
}
