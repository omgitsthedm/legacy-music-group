import PageOpener from '../components/PageOpener'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { studioImages } from '../lib/studio-images'

const checks = [
  { label: 'The service', detail: 'Recording, mixing, mastering or a package, matched to the work you need next.' },
  { label: 'The session time', detail: 'Confirm the date and start time in Dallas local time. Allow for setup and a final listen.' },
  { label: 'The amount due', detail: 'A 50% deposit secures your booking once the studio confirms. The balance is due on the day of the session.' },
  { label: 'Changes and cancellation', detail: 'Give at least 24 hours’ notice. The terms list a $55 rescheduling fee for cancellations with less notice.' },
]

export default function Policies() {
  usePageColor(pageColors.oat)
  useSeo({ title: 'Booking Information', description: 'Review Legacy Music Group’s session information before booking.', path: '/policies' })
  return (
    <div className="pt-20">
      <JsonLd id="policies-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Booking Information', path: '/policies' }])} />
      <PageOpener
        title="Booking information"
        body="Email your dates and what you want to record. Once the studio confirms the time, a 50% deposit reserves it. All times are local to Dallas."
        image={studioImages.controlRoomA}
        shape="soft"
        focus="object-[50%_60%]"
        secondary={{ to: '/terms', label: 'Read booking terms' }}
      />
      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(2rem,4vw,3rem)]">
        <div className="mx-auto max-w-[1400px]">
          <ol className="grid grid-cols-1 border-t border-[rgba(52,43,36,0.14)] sm:grid-cols-2 lg:grid-cols-4">
            {checks.map((c, i) => (
              <li key={c.label} className="reveal border-b border-[rgba(52,43,36,0.14)] py-8 sm:pr-8">
                <span className="font-voice text-[1.1rem] text-[#85452f]">{String(i + 1).padStart(2, '0')}</span>
                <h2 className="mt-3 font-display text-[1.5rem] font-bold leading-[1.1] tracking-[-0.02em] text-[#342b24]">{c.label}</h2>
                <p className="mt-3 font-body text-base leading-[1.65] text-[#655442]">{c.detail}</p>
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
