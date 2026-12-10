import ScrollReveal from '../components/ScrollReveal'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { Link } from 'react-router-dom'

export default function Privacy() {
  usePageColor(pageColors.ink2)
  useSeo({ title: 'Privacy Information', description: 'How Legacy Music Group handles your contact and booking requests.', path: '/privacy' })
  return (
    <div className="pt-20">
      <JsonLd id="privacy-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Privacy Information', path: '/privacy' }])} />
      <section className="pt-[clamp(4rem,8vw,6rem)] pb-[clamp(6rem,12vw,10rem)] px-[clamp(1.25rem,5vw,4rem)]"><div className="mx-auto max-w-[760px] space-y-8"><ScrollReveal><span className="eyebrow text-[#c99b58]">Privacy information</span><h1 className="mt-4 font-display text-[clamp(3rem,7vw,6rem)] font-extrabold leading-[0.9] text-[#f1eadf]">Your request goes directly to Legacy.</h1><p className="font-body text-[1rem] text-[rgba(241,234,223,0.72)] mt-5 leading-[1.8]">When you contact the studio or start a booking, Legacy uses the details you provide to respond to your request and process the session you choose.</p></ScrollReveal><ScrollReveal delay={100}><article className="border-t border-[rgba(241,234,223,0.14)] pt-7"><h2 className="font-display text-[1.5rem] font-bold leading-[1.1] tracking-[-0.02em] text-[#f1eadf]">Optional analytics</h2><p className="font-body text-[0.95rem] text-[rgba(241,234,223,0.72)] leading-[1.75] mt-3">Analytics stays off unless you choose Allow. Your preference is stored only in this browser and can be changed through Analytics settings.</p></article></ScrollReveal><ScrollReveal delay={150}><Link to="/contact" className="btn-outline font-body text-[#f1eadf]">Contact Legacy about privacy</Link></ScrollReveal></div></section>
    </div>
  )
}
