import { MapPin, Mail } from 'lucide-react'
import PageOpener from '../components/PageOpener'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { contact } from '../lib/data'
import { studioImages } from '../lib/studio-images'
import { buildBreadcrumbSchema } from '../lib/schemas'

const termClass = 'eyebrow flex items-center gap-2 text-[#c99b58]'
const valueClass = 'mt-2 font-display text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.15] tracking-[-0.015em] text-[#f1eadf] [overflow-wrap:anywhere]'
const noteClass = 'mt-1 font-body text-[0.9rem] text-[rgba(241,234,223,0.66)]'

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
        title="Contact"
        voice="Studio address and session inquiries."

        image={studioImages.frontDoor}
        shape="arch"
        focus="object-[50%_40%]"
        cta={null}
      >
        <dl className="mt-10 grid max-w-[36rem] grid-cols-1 gap-x-10 border-t border-[rgba(241,234,223,0.14)] sm:grid-cols-2">
          <div className="border-b border-[rgba(241,234,223,0.14)] py-5 sm:col-span-2">
            <dt className={termClass}>
              <MapPin size={13} aria-hidden="true" />
              Studio
            </dt>
            <dd>
              <p className={valueClass}>{contact.addressLine1}</p>
              <p className={noteClass}>{contact.addressLine2}</p>
            </dd>
          </div>
          <div className="border-b border-[rgba(241,234,223,0.14)] py-5">
            <dt className={termClass}>
              <Mail size={13} aria-hidden="true" />
              Email
            </dt>
            <dd>
              <a href={`mailto:${contact.email}`} className={`${valueClass} inline-flex items-center text-[1.05rem] sm:text-[1.15rem] transition-colors duration-300 hover:text-[#c99b58]`}>
                {contact.email}
              </a>
              <p className={noteClass}>Mike Ziemer · Studio bookings</p>
            </dd>
          </div>
        </dl>
      </PageOpener>

    </div>
  )
}
