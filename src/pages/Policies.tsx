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
        title="Confirm details with the studio."
        voice="Four things to check before you pay."
        body="Before you pay, confirm the service, session time, amount due, and rules for changes or cancellation. Read Legacy’s published booking terms and ask the team how they apply to your booking."
        image={studioImages.controlRoomA}
        shape="soft"
        focus="object-[50%_60%]"
        object={studioImages.cutOutboard}
        objectClass="w-[58%] -left-[8%] -bottom-[6%]"
        secondary={{ to: '/terms', label: 'Read booking terms' }}
      />
      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(2rem,4vw,3rem)]">
        <div className="mx-auto max-w-[1400px]">
          <ol className="grid grid-cols-1 border-t border-[rgba(245,240,232,0.14)] sm:grid-cols-2 lg:grid-cols-4">
            {checks.map((c, i) => (
              <li key={c.label} className="reveal border-b border-[rgba(245,240,232,0.14)] py-8 sm:pr-8">
                <span className="font-voice text-[1.1rem] text-[#F2B11F]">{String(i + 1).padStart(2, '0')}</span>
                <h2 className="mt-3 font-display text-[1.5rem] font-bold leading-[1.1] tracking-[-0.02em] text-[#F5F0E8]">{c.label}</h2>
                <p className="mt-3 font-body text-[0.95rem] leading-[1.65] text-[rgba(245,240,232,0.66)]">{c.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <CloseCall
        eyebrow="Checked?"
        title={
          <>
            Then pick
            <br />
            your time.
          </>
        }
        voice="Live openings, Dallas local time."
        image={studioImages.detailFaders}
        shape="pill"
        focus="object-[50%_60%]"
        object={null}
        secondary={{ to: '/contact', label: 'Ask the studio first' }}
      />
    </div>
  )
}
