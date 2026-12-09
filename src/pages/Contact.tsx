import { MapPin, Phone, Mail, CalendarDays } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageOpener from '../components/PageOpener'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { contact } from '../lib/data'
import { studioImages } from '../lib/studio-images'
import { buildBreadcrumbSchema } from '../lib/schemas'
import ContactForm from '../components/ContactForm'

const termClass = 'eyebrow flex items-center gap-2 text-[#F2B11F]'
const valueClass = 'mt-2 font-display text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.15] tracking-[-0.015em] text-[#F5F0E8] [overflow-wrap:anywhere]'
const noteClass = 'mt-1 font-body text-[0.9rem] text-[rgba(245,240,232,0.66)]'

export default function Contact() {
  usePageColor(pageColors.plum)
  useSeo({
    title: 'Contact',
    description: 'Contact Legacy Music Group about your studio project in Dallas.',
    path: '/contact',
  })

  return (
    <div className="pt-20">
      <JsonLd id="contact-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])} />

      <PageOpener
        eyebrow="Get in touch"
        title={
          <>
            Let&apos;s talk about
            <br />
            your project.
          </>
        }
        voice="Tell us what you’re making. We’ll say what comes next."
        body="Where the project stands, when you hope to work, and what you need from the room. The studio follows up with the right next step."
        image={studioImages.frontDoor}
        shape="arch"
        focus="object-[50%_40%]"
        object={studioImages.cutMic}
        objectClass="w-[44%] -right-[8%] -bottom-[5%]"
        cta={null}
      >
        <dl className="mt-10 grid max-w-[36rem] grid-cols-1 gap-x-10 border-t border-[rgba(245,240,232,0.14)] sm:grid-cols-2">
          <div className="border-b border-[rgba(245,240,232,0.14)] py-5 sm:col-span-2">
            <dt className={termClass}>
              <MapPin size={13} aria-hidden="true" />
              Studio
            </dt>
            <dd>
              <p className={valueClass}>{contact.addressLine1}</p>
              <p className={noteClass}>{contact.addressLine2}</p>
            </dd>
          </div>
          <div className="border-b border-[rgba(245,240,232,0.14)] py-5">
            <dt className={termClass}>
              <Phone size={13} aria-hidden="true" />
              Phone
            </dt>
            <dd>
              <a href={`tel:${contact.phoneE164}`} className={`${valueClass} inline-flex items-center transition-colors duration-300 hover:text-[#F2B11F]`}>
                {contact.phone}
              </a>
              <p className={noteClass}>Call the studio directly.</p>
            </dd>
          </div>
          <div className="border-b border-[rgba(245,240,232,0.14)] py-5">
            <dt className={termClass}>
              <Mail size={13} aria-hidden="true" />
              Email
            </dt>
            <dd>
              <a href={`mailto:${contact.email}`} className={`${valueClass} inline-flex items-center text-[1.05rem] sm:text-[1.15rem] transition-colors duration-300 hover:text-[#F2B11F]`}>
                {contact.email}
              </a>
              <p className={noteClass}>Email the studio directly.</p>
            </dd>
          </div>
        </dl>
      </PageOpener>

      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(5rem,10vw,9rem)]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-16 gap-y-10 border-t border-[rgba(245,240,232,0.14)] pt-[clamp(3rem,6vw,5rem)] lg:grid-cols-[5fr_7fr]">
          <div className="reveal lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow text-[#F2B11F]">Write to the studio</p>
            <h2 className="mt-4 font-display text-[clamp(2.25rem,4.6vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-[#F5F0E8]">
              Or send it
              <br />
              in writing.
            </h2>
            <p className="mt-5 max-w-[26rem] font-body text-[1.05rem] leading-[1.7] text-[rgba(245,240,232,0.72)]">Four fields. The studio reads every message and replies with the next step.</p>
            <div className="mt-9 border-t border-[rgba(245,240,232,0.14)] pt-7">
              <h3 className="font-display text-[1.5rem] font-bold leading-[1.1] tracking-[-0.02em] text-[#F5F0E8]">Ready to choose a time?</h3>
              <p className="mt-2 font-body text-[0.95rem] leading-relaxed text-[rgba(245,240,232,0.66)]">See live studio openings in Dallas local time.</p>
              <Link to="/book" className="btn-gold btn-press mt-5 font-body" data-legacy-event="booking_start">
                <CalendarDays size={17} aria-hidden="true" />
                Book a session
              </Link>
            </div>
          </div>
          <div className="reveal">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  )
}
