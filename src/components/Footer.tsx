import { Link } from 'react-router-dom'
import { Instagram, Youtube } from 'lucide-react'
import { contact, services, neighborhoods } from '../lib/data'
import LifiCredit from './LifiCredit'
import MotionToggle from './MotionToggle'
import { LEGACY_LOGO } from '../lib/studio-images'

const colHeading = 'eyebrow text-[rgba(245,240,232,0.55)]'
const colLink = 'flex min-h-[36px] items-center font-body text-[0.95rem] text-[rgba(245,240,232,0.78)] transition-colors duration-300 hover:text-[#F2B11F]'

/**
 * The last screen on every page: the studio's line and the booking call,
 * then the map of the site in ruled columns, then the small print.
 */
export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-[rgba(245,240,232,0.1)] px-[clamp(1.25rem,5vw,4rem)]">
      <div className="mx-auto max-w-[1400px]">
        {/* The closing line */}
        <div className="grid grid-cols-1 gap-x-16 gap-y-10 py-[clamp(3.5rem,7vw,6rem)] lg:grid-cols-[7fr_5fr] lg:items-end">
          <div>
            <p className="eyebrow text-[#F2B11F]">Legacy Music Group · Deep Ellum</p>
            <p className="mt-4 font-display text-[clamp(2.75rem,7vw,7rem)] font-extrabold leading-[0.9] text-[#F5F0E8]">
              Record your
              <br />
              legacy.
            </p>
          </div>
          <div className="lg:justify-self-end">
            <p className="font-voice max-w-[22rem] text-[clamp(1.35rem,2vw,1.75rem)] leading-[1.25] text-[rgba(245,240,232,0.86)]">
              {contact.addressLine1}, {contact.addressLine2}. Main Street, under the sign.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link to="/book" className="btn-gold btn-press font-body" data-legacy-event="booking_start">
                Book a session
              </Link>
              <a href={`tel:${contact.phoneE164}`} className="link-live font-body text-[1rem] font-medium text-[#F5F0E8]">
                {contact.phone}
              </a>
            </div>
          </div>
        </div>

        {/* The map of the site */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 border-t border-[rgba(245,240,232,0.1)] py-12 md:grid-cols-4 lg:grid-cols-[1.3fr_0.8fr_1fr_0.9fr_1.5fr]">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Link to="/" className="inline-flex" aria-label="Back to the home page">
              <img
                src={LEGACY_LOGO.src}
                alt=""
                width={LEGACY_LOGO.width}
                height={LEGACY_LOGO.height}
                className="h-auto w-[180px]"
                loading="lazy"
                decoding="async"
              />
            </Link>
            <p className="mt-5 max-w-[20rem] font-body text-[0.95rem] leading-[1.65] text-[rgba(245,240,232,0.66)]">
              Recording and music production on Main Street in Deep Ellum. Plan the session, work on the song, and talk through what comes next.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={contact.social.instagram}
                aria-label="Instagram"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(245,240,232,0.2)] text-[rgba(245,240,232,0.78)] transition-colors duration-300 hover:border-[#F2B11F] hover:bg-[#F2B11F] hover:text-[#0C0A12]"
              >
                <Instagram size={16} />
              </a>
              <a
                href={contact.social.youtube}
                aria-label="YouTube"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(245,240,232,0.2)] text-[rgba(245,240,232,0.78)] transition-colors duration-300 hover:border-[#F2B11F] hover:bg-[#F2B11F] hover:text-[#0C0A12]"
              >
                <Youtube size={16} />
              </a>
            </div>
          </div>

          <div>
            <h3 className={colHeading}>Explore</h3>
            <ul className="mt-4">
              {[
                { label: 'Studio', href: '/studio' },
                { label: 'Gear', href: '/gear' },
                { label: 'Engineers', href: '/engineers' },
                { label: 'Pricing', href: '/pricing' },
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
            <h3 className={colHeading}>Services</h3>
            <ul className="mt-4">
              {services.slice(0, 5).map((s) => (
                <li key={s.slug}>
                  <Link to={`/services/${s.slug}`} className={colLink}>
                    {s.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className={colHeading}>Resources</h3>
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
            <h3 className={colHeading}>Connect</h3>
            <ul className="mt-4">
              <li className="flex min-h-[36px] items-center font-body text-[0.95rem] leading-[1.4] text-[rgba(245,240,232,0.78)]">
                <span>
                  {contact.addressLine1}
                  <br />
                  {contact.addressLine2}
                </span>
              </li>
              <li>
                <a href={`tel:${contact.phoneE164}`} className={colLink}>
                  {contact.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${contact.email}`} className={`${colLink} min-w-0 [overflow-wrap:anywhere] lg:[overflow-wrap:normal]`}>
                  <span>
                    {contact.email.split('@')[0]}@<wbr />{contact.email.split('@')[1]}
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Neighborhoods */}
        <div className="grid grid-cols-1 gap-x-8 gap-y-3 border-t border-[rgba(245,240,232,0.1)] py-8 lg:grid-cols-[1.4fr_4fr]">
          <p className={colHeading}>Serving Dallas–Fort Worth</p>
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {neighborhoods.map((n) => (
              <Link key={n.slug} to={`/neighborhoods/${n.slug}`} className="inline-flex min-h-[36px] items-center font-body text-[0.9rem] text-[rgba(245,240,232,0.66)] transition-colors duration-300 hover:text-[#F2B11F]">
                {n.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Small print */}
        <div className="flex flex-col gap-4 border-t border-[rgba(245,240,232,0.1)] py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body text-[0.85rem] text-[rgba(245,240,232,0.55)]">© {year} Legacy Music Group. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {[
              { label: 'Policies', href: '/policies' },
              { label: 'Privacy', href: '/privacy' },
              { label: 'Terms', href: '/terms' },
              { label: 'Studio access', href: '/studio-admin' },
            ].map((link) => (
              <Link key={link.href} to={link.href} className="inline-flex min-h-[36px] items-center font-body text-[0.85rem] text-[rgba(245,240,232,0.55)] transition-colors duration-300 hover:text-[#F5F0E8]">
                {link.label}
              </Link>
            ))}
            <MotionToggle />
          </div>
        </div>

        <div className="flex justify-center pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:justify-start">
          <LifiCredit size="11px" className="text-[rgba(245,240,232,0.55)] transition-colors duration-300 hover:text-[#F2B11F]" />
        </div>
      </div>
    </footer>
  )
}
