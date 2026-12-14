import SessionGuide from '../components/SessionGuide'
import { Link } from 'react-router-dom'
import JsonLd from '../components/JsonLd'
import { pageColors, usePageColor } from '../lib/page-theme'
import { useSeo } from '../lib/seo'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'
import { contact } from '../lib/data'

export default function Booking() {
  usePageColor(pageColors.linen)
  useSeo({ title: 'Book a Recording Session in Dallas', description: 'Email the studio at mz@legacymusicgroup.com to arrange a recording session at Legacy Music Group in Dallas.', path: '/book' })
  return (
    <div className="booking-guide-page">
      <JsonLd id="booking-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Session inquiries', path: '/book' }])} />
      <section className="studio-shell booking-intro">
        <h1 className="font-display text-[clamp(2.6rem,6vw,6rem)] leading-none">Book a session</h1>
        <p>Already know what you need? Email <a href={BOOKING_HANDOFF_URL} data-legacy-event="booking_start">{contact.email}</a> with your dates.</p>
        <SessionGuide />
        <nav className="guide-links" aria-label="Before your session">
          <Link to="/blog/first-studio-session-dallas">First session guide</Link>
          <Link to="/music">Music</Link>
          <Link to="/spoken-word">Narration and voiceover</Link>
          <Link to="/contact">Directions to the studio</Link>
        </nav>
      </section>
    </div>
  )
}
