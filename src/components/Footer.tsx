import { Link } from 'react-router-dom'
import { Instagram, Youtube } from 'lucide-react'
import { contact, services, neighborhoods } from '../lib/data'
import LifiCredit from './LifiCredit'
import MotionToggle from './MotionToggle'
import Wordmark from './Wordmark'

const colHeading = 'eyebrow text-[#655442]'
const spokenWordSlugs = new Set(['audiobooks', 'podcasts', 'voiceover'])
const musicServices = services.filter(s => !spokenWordSlugs.has(s.slug))
const voiceServices = services.filter(s => spokenWordSlugs.has(s.slug))
const colLink = 'flex min-h-[44px] items-center font-body text-base text-[rgba(52,43,36,0.78)] transition-colors duration-300 hover:text-[#85452f]'

/**
 * The last screen on every page: the studio's line and the booking call,
 * then the map of the site in ruled columns, then the small print.
 */
export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="brand-footer border-t border-[rgba(52,43,36,0.1)] px-[clamp(1.25rem,5vw,4rem)]">
      <div className="mx-auto max-w-[1400px]">
        {/* The map of the site */}
        <div className="footer-map grid grid-cols-2 gap-x-8 gap-y-10 border-t border-[rgba(52,43,36,0.1)] py-12 md:grid-cols-4 lg:grid-cols-[1.3fr_0.8fr_1fr_0.9fr_1.5fr]">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Link to="/" className="inline-flex" aria-label="Home page for Legacy Music Group">
              <Wordmark />
            </Link>
            <p className="mt-5 max-w-[20rem] font-body text-base leading-[1.65] text-[#655442]">
              Recording studio in Deep Ellum, Dallas.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={contact.social.instagram}
                aria-label="Instagram"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(52,43,36,0.2)] text-[rgba(52,43,36,0.78)] transition-colors duration-300 hover:border-[#c99b58] hover:bg-[#c99b58] hover:text-[#0b0a08]"
              >
                <Instagram size={16} />
              </a>
              <a
                href={contact.social.youtube}
                aria-label="YouTube"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(52,43,36,0.2)] text-[rgba(52,43,36,0.78)] transition-colors duration-300 hover:border-[#c99b58] hover:bg-[#c99b58] hover:text-[#0b0a08]"
              >
                <Youtube size={16} />
              </a>
            </div>
            <div id="site-credit" className="studio-footer-credit"><LifiCredit /></div>
            <MotionToggle className="footer-motion-control" />
          </div>

          <div>
            <h2 className={colHeading}>Explore</h2>
            <ul className="mt-4">
              {[
                { label: 'The studio', href: '/studio' },
                { label: 'Music', href: '/music' },
                { label: 'Spoken word', href: '/spoken-word' },
                { label: 'Gear', href: '/gear' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'Plan a session', href: '/book' },
              ].map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className={colLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className={colHeading}>Music</h2>
            <ul className="mt-4">
              {musicServices.map((s) => (
                <li key={s.slug}>
                  <Link to={`/services/${s.slug}`} className={colLink}>
                    {s.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className={colHeading}>Spoken word</h2>
            <ul className="mt-4">
              {voiceServices.map(s => (
                <li key={s.slug}><Link to={'/services/' + s.slug} className={colLink}>{s.shortName}</Link></li>
              ))}
              <li><Link to="/services" className={colLink}>All services</Link></li>
            </ul>
          </div>

          <div>
            <h2 className={colHeading}>Resources</h2>
            <ul className="mt-4">
              {[
                { label: 'Journal', href: '/blog' },
                { label: 'Reviews', href: '/reviews' },
                { label: 'Events', href: '/events' },
                { label: 'FAQ', href: '/faq' },
              ].map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className={colLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className={colHeading}>Connect</h2>
            <ul className="mt-4">
              <li className="flex min-h-[44px] items-center font-body text-base leading-[1.4] text-[rgba(52,43,36,0.78)]">
                <span>
                  {contact.addressLine1}
                  <br />
                  {contact.addressLine2}
                </span>
              </li>
              <li>
                <a href={`mailto:${contact.email}`} className={`${colLink} min-w-0 [overflow-wrap:anywhere] lg:[overflow-wrap:normal]`}>
                  <span>
                    Studio bookings
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Neighborhoods */}
        <div className="grid grid-cols-1 gap-x-8 gap-y-3 border-t border-[rgba(52,43,36,0.1)] py-8 lg:grid-cols-[1.4fr_4fr]">
          <p className={colHeading}>Serving Dallas–Fort Worth</p>
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {neighborhoods.map((n) => (
              <Link key={n.slug} to={`/neighborhoods/${n.slug}`} className="inline-flex min-h-[44px] items-center font-body text-base text-[#655442] transition-colors duration-300 hover:text-[#85452f]">
                {n.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Small print */}
        <div className="flex flex-col gap-4 border-t border-[rgba(52,43,36,0.1)] py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body text-base text-[#655442]">© {year} Legacy Music Group. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <button type="button" id="studio-preferences"
              className="inline-flex min-h-[44px] items-center font-body text-base text-[#655442] hover:underline"
              onClick={() => window.dispatchEvent(new Event('legacy:preferences'))}>
              Analytics
            </button>
            {[
              { label: 'Policies', href: '/policies' },
              { label: 'Privacy', href: '/privacy' },
              { label: 'Terms', href: '/terms' },
              { label: 'Studio access', href: '/studio-admin' },
            ].map((link) => (
              <Link key={link.href} to={link.href} className="inline-flex min-h-[44px] items-center font-body text-base text-[#655442] transition-colors duration-300 hover:text-[#342b24]">
                {link.label}
              </Link>
            ))}
          </div>
        </div>


      </div>
    </footer>
  )
}
