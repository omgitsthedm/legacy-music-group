import { useState, useEffect, useRef, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import Wordmark from './Wordmark'
import { contact } from '../lib/data'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const menuPanel = useRef<HTMLDivElement>(null)
  const location = useLocation()

  // The docked call to action steps aside while the menu covers the page.
  useEffect(() => {
    document.documentElement.toggleAttribute('data-menu-open', menuOpen)
    return () => document.documentElement.removeAttribute('data-menu-open')
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen) return
    const links = Array.from(menuPanel.current?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? [])
    // Wait for the existing visibility transition to expose the menu before focusing it,
    // and keep trying briefly if the browser is still laying the panel out.
    let focusTimer = 0
    let tries = 0
    const focusFirst = () => {
      const first = links[0]
      if (!first) return
      first.focus({ preventScroll: true })
      if (document.activeElement !== first && tries++ < 20) focusTimer = window.setTimeout(focusFirst, 50)
    }
    let focusFrame = requestAnimationFrame(() => {
      focusFrame = requestAnimationFrame(focusFirst)
    })
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setMenuOpen(false)
        menuButton.current?.focus()
      } else if (event.key === 'Tab') {
        const first = menuButton.current
        const last = links.at(-1)
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      cancelAnimationFrame(focusFrame)
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [menuOpen])

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { label: 'Music', href: '/music' },
    { label: 'Spoken word', href: '/spoken-word' },
    { label: 'The studio', href: '/studio' },
    { label: 'Session rates', href: '/pricing' },
  ]

  const isActive = (href: string) =>
    location.pathname === href || location.pathname.startsWith(href + '/')

  // The bar turns solid once the page moves or the menu opens. Over the home photograph it stays clear.
  const solid = scrolled || menuOpen || location.pathname !== '/'

  return (
    <>
      <nav
        aria-label="Primary"
        className={`studio-navigation fixed top-0 left-0 right-0 z-50 h-20 border-b px-[clamp(1.25rem,5vw,4rem)] transition-colors duration-300 ${
          solid
            ? 'bg-[var(--page)] border-[rgba(241,234,223,0.1)]'
            : 'bg-transparent border-transparent'
        }`}
      >
        <div className="mx-auto max-w-[1400px] h-full flex items-center justify-between">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center shrink-0"
            aria-label="Legacy Music Group home"
          >
            <Wordmark />
          </Link>

          <div className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                aria-current={isActive(link.href) ? 'page' : undefined}
                className={`relative font-body text-[0.95rem] tracking-normal py-2 transition-colors duration-300 ${
                  isActive(link.href)
                    ? 'text-[#f1eadf] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-px after:bg-[#c99b58]'
                    : 'text-[rgba(241,234,223,0.78)] hover:text-[#f1eadf]'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              to="mailto:mz@legacymusicgroup.com?subject=Studio%20session%20request"
              className="studio-nav-cta btn-press hidden sm:inline-flex items-center justify-center bg-[#c99b58] text-[#0b0a08] font-body text-[0.85rem] font-semibold px-6 py-2.5 rounded-full hover:bg-[#a87638] transition-colors duration-300"
            >
              Email the studio
            </Link>
            <button
              ref={menuButton}
              type="button"
              className="lg:hidden text-[#f1eadf] p-2 -mr-2"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              aria-controls="legacy-mobile-navigation"
            >
              {menuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </nav>

      <div
        ref={menuPanel}
        id="legacy-mobile-navigation"
        aria-hidden={!menuOpen}
        className={`studio-mobile-menu fixed inset-0 z-40 bg-[var(--page)] transition-opacity duration-300 lg:hidden overflow-y-auto ${
          menuOpen ? 'menu-open opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
      >
        <div className="flex min-h-full flex-col px-[clamp(1.25rem,5vw,4rem)] pb-[max(2rem,env(safe-area-inset-bottom))] pt-28">
          <ol className="menu-list flex flex-col border-t border-[rgba(241,234,223,0.14)]">
            {navLinks.map((link, i) => (
              <li key={link.href} style={{ '--i': i } as CSSProperties}>
                <Link
                  to={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                  className="flex min-h-[68px] items-baseline gap-5 border-b border-[rgba(241,234,223,0.14)] font-display text-[clamp(2.4rem,9vw,3.4rem)] font-extrabold leading-none tracking-[-0.03em] text-[#f1eadf] transition-colors duration-300 hover:text-[#c99b58] aria-[current=page]:text-[#c99b58]"
                >
                  <span className="font-voice text-[1rem] font-normal tracking-normal text-[#c99b58]">{String(i + 1).padStart(2, '0')}</span>
                  {link.label}
                </Link>
              </li>
            ))}
          </ol>
          <div className="menu-list mt-6 flex flex-wrap items-center gap-x-6 gap-y-2" style={{ '--i': navLinks.length } as CSSProperties}>
            {[
              { label: 'FAQ', href: '/faq' },
              { label: 'Gear', href: '/gear' },
              { label: 'Reviews', href: '/reviews' },
              { label: 'Events', href: '/events' },
            ].map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setMenuOpen(false)}
                className="eyebrow inline-flex min-h-[36px] items-center text-[rgba(241,234,223,0.66)] transition-colors duration-300 hover:text-[#f1eadf]"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="menu-list mt-auto grid grid-cols-1 gap-x-8 gap-y-6 pt-10 sm:grid-cols-2 sm:items-end" style={{ '--i': navLinks.length + 1 } as CSSProperties}>
            <div>
              <p className="font-voice text-[1.25rem] leading-[1.3] text-[rgba(241,234,223,0.86)]">
                {contact.addressLine1}, {contact.addressLine2}.
              </p>
              <a href={`mailto:${contact.email}`} className="link-live mt-3 inline-flex font-body text-[1rem] font-medium text-[#f1eadf]">
                Session inquiries
              </a>
            </div>
            <Link
              to="mailto:mz@legacymusicgroup.com?subject=Studio%20session%20request"
              onClick={() => setMenuOpen(false)}
              data-legacy-event="booking_start"
              className="btn-gold btn-press font-body sm:justify-self-end"
            >
              Email the studio
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
