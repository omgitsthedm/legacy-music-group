import BookingFlow from '../components/BookingFlow'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { buildBreadcrumbSchema } from '../lib/schemas'

export default function Booking() {
  useSeo({ title: 'Book a Session', description: 'Choose a Legacy Music Group studio session and check live availability in Dallas.', path: '/book' })
  return <div className="pt-20"><JsonLd id="booking-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Book a session', path: '/book' }])} /><section className="pt-[clamp(4rem,8vw,6rem)] pb-12 px-[clamp(1.5rem,5vw,4rem)]"><div className="mx-auto max-w-[800px]"><span className="font-body text-[0.75rem] uppercase tracking-[2px] text-[#E8A33D] font-medium">Studio booking</span><h1 className="mt-3 font-display text-balance text-[clamp(2.5rem,5vw,4.5rem)] leading-[1] tracking-[-1.5px] text-[#F5F0E8]">Book time at Legacy.</h1><p className="mt-4 max-w-[620px] font-body text-[1rem] leading-[1.7] text-[#A38F7B]">Choose a studio service, select a live opening, and continue to secure payment. All available times are shown in Dallas local time.</p></div></section><section className="pb-[clamp(5rem,10vw,8rem)] px-[clamp(1.5rem,5vw,4rem)]"><div className="mx-auto max-w-[800px]"><BookingFlow /></div></section></div>
}
