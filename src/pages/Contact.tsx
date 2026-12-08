import { MapPin, Phone, Mail, CalendarDays } from 'lucide-react'
import ScrollReveal from '../components/ScrollReveal'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { contact } from '../lib/data'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { Link } from 'react-router-dom'
import ContactForm from '../components/ContactForm'

const actionClass = 'group flex min-h-14 items-center justify-center gap-2 rounded-full px-6 py-3 font-body text-[0.95rem] font-medium transition-colors duration-300'

export default function Contact() {
  useSeo({
    title: 'Contact',
    description: 'Contact Legacy Music Group about your studio project in Dallas.',
    path: '/contact',
  })

  return (
    <div className="pt-20">
      <JsonLd id="contact-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])} />
      <section className="pt-[clamp(4rem,8vw,6rem)] pb-12 px-[clamp(1.5rem,5vw,4rem)]">
        <div className="mx-auto max-w-[800px] text-center">
          <ScrollReveal>
            <span className="font-body text-[0.75rem] uppercase tracking-[2px] text-[#E8A33D] font-medium">Get in Touch</span>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.0] tracking-[-1.5px] text-[#F5F0E8] mt-3">Let&apos;s talk about your project.</h1>
            <p className="font-body text-[1rem] text-[#A38F7B] mt-4 leading-[1.7] max-w-[620px] mx-auto">
              Tell us what you are making, where the project stands, and when you hope to work. The studio will follow up with the right next step.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <section className="pb-16 px-[clamp(1.5rem,5vw,4rem)]"><div className="mx-auto max-w-[760px]"><ScrollReveal><ContactForm /></ScrollReveal><div className="mt-5 rounded-2xl border border-[rgba(232,163,61,0.28)] bg-[#111111] p-6 sm:flex sm:items-center sm:justify-between sm:gap-6"><div><h2 className="font-display text-2xl text-[#F5F0E8]">Ready to choose a time?</h2><p className="mt-2 font-body text-[0.95rem] leading-relaxed text-[#A38F7B]">See live studio openings in Dallas local time.</p></div><Link to="/book" className={`${actionClass} mt-5 bg-[#E8A33D] text-[#0A0A0A] hover:bg-[#D4873C] sm:mt-0 sm:shrink-0`}><CalendarDays size={17} aria-hidden="true" />Book a session</Link></div></div></section>

      <section className="py-12 px-[clamp(1.5rem,5vw,4rem)] bg-[#111111]">
        <div className="mx-auto max-w-[960px] grid grid-cols-1 sm:grid-cols-3 gap-8">
          <ScrollReveal><div className="text-center"><MapPin size={20} className="text-[#E8A33D] mx-auto mb-4" aria-hidden="true" /><p className="font-body text-[0.95rem] text-[#F5F0E8] font-medium">{contact.addressLine1}</p><p className="font-body text-[0.85rem] text-[#A38F7B] mt-1">{contact.addressLine2}</p></div></ScrollReveal>
          <ScrollReveal delay={100}><div className="text-center"><Phone size={20} className="text-[#E8A33D] mx-auto mb-4" aria-hidden="true" /><a href={`tel:${contact.phoneE164}`} className="font-body text-[0.95rem] text-[#F5F0E8] font-medium hover:text-[#E8A33D] transition-colors duration-300">{contact.phone}</a><p className="font-body text-[0.85rem] text-[#A38F7B] mt-1">Call the studio directly.</p></div></ScrollReveal>
          <ScrollReveal delay={200}><div className="text-center"><Mail size={20} className="text-[#E8A33D] mx-auto mb-4" aria-hidden="true" /><a href={`mailto:${contact.email}`} className="font-body text-[0.95rem] text-[#F5F0E8] font-medium hover:text-[#E8A33D] transition-colors duration-300 break-all">{contact.email}</a><p className="font-body text-[0.85rem] text-[#A38F7B] mt-1">Email the studio directly.</p></div></ScrollReveal>
        </div>
      </section>
    </div>
  )
}
