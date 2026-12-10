import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { contact } from '../lib/data'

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
    const footer = document.querySelector('footer')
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
      <div className="flex items-center gap-1 rounded-full border border-[rgba(245,240,232,0.14)] bg-[rgba(12,10,18,0.82)] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl">
        <Link
          to="mailto:mz@legacymusicgroup.com?subject=Studio%20session%20request"
          tabIndex={on ? 0 : -1}
          data-legacy-event="booking_start"
          className="btn-press inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[#F2B11F] px-6 font-body text-[0.95rem] font-semibold text-[#0C0A12] transition-colors duration-300 hover:bg-[#ffc94a] sm:flex-none"
        >
          Book a session
        </Link>
        <a
          href={`mailto:${contact.email}`}
          tabIndex={on ? 0 : -1}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 font-body text-[0.95rem] font-medium text-[#F5F0E8] transition-colors duration-300 hover:text-[#F2B11F]"
        >
          <Mail size={15} aria-hidden="true" />
          <span className="hidden sm:inline">Email Mike</span>
          <span className="sm:hidden">Email</span>
        </a>
      </div>
    </div>
  )
}
