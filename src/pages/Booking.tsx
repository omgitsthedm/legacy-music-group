import JsonLd from '../components/JsonLd'
import { pageColors, usePageColor } from '../lib/page-theme'
import { useSeo } from '../lib/seo'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'
import { contact } from '../lib/data'

export default function Booking() {
  usePageColor(pageColors.linen)
  useSeo({ title: 'Book a Session', description: 'Email the studio at mz@legacymusicgroup.com to arrange a recording session at Legacy Music Group in Dallas.', path: '/book' })
  return (
    <div className="studio-edition">
      <JsonLd id="booking-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Session inquiries', path: '/book' }])} />
      <section className="studio-shell studio-enquiries">
        <h1 className="font-display text-[clamp(2.6rem,6vw,6rem)] leading-none">Book a session</h1>
        <p className="mt-6">For a quote or an open date, email us what you want to record, when you can come in and when you need the files.</p>
        <a className="studio-inline-link" href={BOOKING_HANDOFF_URL} data-legacy-event="booking_start">{contact.email}</a>
      </section>
    </div>
  )
}
