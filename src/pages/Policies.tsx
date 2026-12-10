import PageOpener from '../components/PageOpener'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { studioImages } from '../lib/studio-images'

const checks = [
  { label: 'The service', detail: 'Recording, mixing, mastering or a package, matched to the work you need next.' },
  { label: 'The session time', detail: 'Shown in Dallas local time. Confirm the start and the hours you booked.' },
  { label: 'The amount due', detail: 'What you pay now and what, if anything, is settled at the studio.' },
  { label: 'Changes and cancellation', detail: 'The published terms for moving, cancelling or extending a session.' },
]

export default function Policies() {
  usePageColor(pageColors.ink2)
  useSeo({ title: 'Booking Information', description: 'Review Legacy Music Group’s session information before booking.', path: '/policies' })
  return (
    <div className="pt-20">
      <JsonLd id="policies-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Booking Information', path: '/policies' }])} />
      <PageOpener
        eyebrow="Booking information"
        title="Booking information"
        voice="Session times, payments and changes."
        body="Review the session details and the studio’s terms before payment. All session times are local to Dallas."
        image={studioImages.controlRoomA}
        shape="soft"
        focus="object-[50%_60%]"
        secondary={{ to: '/terms', label: 'Read booking terms' }}
      />
      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(2rem,4vw,3rem)]">
        <div className="mx-auto max-w-[1400px]">
          <ol className="grid grid-cols-1 border-t border-[rgba(241,234,223,0.14)] sm:grid-cols-2 lg:grid-cols-4">
            {checks.map((c, i) => (
              <li key={c.label} className="reveal border-b border-[rgba(241,234,223,0.14)] py-8 sm:pr-8">
                <span className="font-voice text-[1.1rem] text-[#c99b58]">{String(i + 1).padStart(2, '0')}</span>
                <h2 className="mt-3 font-display text-[1.5rem] font-bold leading-[1.1] tracking-[-0.02em] text-[#f1eadf]">{c.label}</h2>
                <p className="mt-3 font-body text-[0.95rem] leading-[1.65] text-[rgba(241,234,223,0.66)]">{c.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <CloseCall
        image={studioImages.detailFaders}
        shape="pill"
        focus="object-[50%_60%]"
        secondary={{ to: '/contact', label: 'Contact details' }}
      />
    </div>
  )
}
