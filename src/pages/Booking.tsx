import JsonLd from '../components/JsonLd'
import { pageColors, usePageColor } from '../lib/page-theme'
import { useSeo } from '../lib/seo'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { contact } from '../lib/data'

export default function Booking() {
  usePageColor(pageColors.ink)
  useSeo({ title: 'Book a Session', description: 'Email Mike at mz@legacymusicgroup.com to arrange a recording session at Legacy Music Group in Dallas.', path: '/book' })
  return <div className="pt-20"><JsonLd id="booking-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Book a session', path: '/book' }])} /><section className="pt-[clamp(4rem,8vw,6rem)] pb-12 px-[clamp(1.25rem,5vw,4rem)]"><div className="mx-auto max-w-[800px]"><span className="eyebrow text-[#F2B11F]">Studio booking</span><h1 className="mt-4 font-display text-balance text-[clamp(3rem,7.4vw,6rem)] font-extrabold leading-[0.9] text-[#F5F0E8]">Book time at Legacy.</h1><p className="font-voice mt-6 max-w-[30rem] text-[clamp(1.4rem,2.3vw,1.95rem)] leading-[1.22] text-[rgba(245,240,232,0.92)]">Email Mike to arrange your session.</p><p className="mt-4 max-w-[620px] font-body text-[1.05rem] leading-[1.7] text-[rgba(245,240,232,0.72)]">Tell Mike what you’re working on, the type of session you need and your preferred dates. He’ll help arrange the details with you.</p><div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4"><a href={`mailto:${contact.email}?subject=Studio%20session%20request`} className="btn-gold btn-press font-body" data-legacy-event="contact">Email Mike</a><a href={`mailto:${contact.email}`} className="link-live [overflow-wrap:anywhere] font-body text-[1rem] font-medium text-[#F5F0E8]">{contact.email}</a></div></div></section></div>
}
