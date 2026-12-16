import ScrollReveal from '../components/ScrollReveal'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { Link } from 'react-router-dom'

export default function Privacy() {
  usePageColor(pageColors.oat)
  useSeo({ title: 'Privacy Information', description: 'How Legacy Music Group handles your contact and booking requests.', path: '/privacy' })
  return (
    <div className="pt-20">
      <JsonLd id="privacy-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Privacy Information', path: '/privacy' }])} />
      <section className="pt-[clamp(4rem,8vw,6rem)] pb-[clamp(6rem,12vw,10rem)] px-[clamp(1.25rem,5vw,4rem)]"><div className="mx-auto max-w-[760px] space-y-8"><ScrollReveal><span className="eyebrow text-[#85452f]">Privacy information</span><h1 className="mt-4 font-display text-[clamp(3rem,7vw,6rem)] font-extrabold leading-[0.9] text-[#342b24]">Your request goes directly to Legacy.</h1><p className="font-body text-[1rem] text-[rgba(52,43,36,0.72)] mt-5 leading-[1.8]">When you contact the studio or start a booking, Legacy uses the details you provide to respond to your request and process the session you choose.</p></ScrollReveal><ScrollReveal delay={100}><article className="border-t border-[rgba(52,43,36,0.14)] pt-7"><h2 className="font-display text-[1.5rem] font-bold leading-[1.1] tracking-[-0.02em] text-[#342b24]">Optional analytics</h2><p className="font-body text-base text-[rgba(52,43,36,0.72)] leading-[1.75] mt-3">Google Analytics stays off until you choose Yes. With permission, we count visits, session choices, requests to open your email app and clicks for directions. We don’t include your message in these events. Opening a draft does not send an email. You can change your choice anytime with the Analytics button in the footer. It applies only to this browser.</p></article></ScrollReveal><ScrollReveal delay={150}><Link to="/contact" className="btn-outline font-body text-[#342b24]">Contact Legacy about privacy</Link></ScrollReveal></div></section>
    </div>
  )
}
