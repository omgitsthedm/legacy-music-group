import { Link } from 'react-router-dom'
import CopyAddress from '../components/CopyAddress'
import { MapPin, Mail } from 'lucide-react'
import PageOpener from '../components/PageOpener'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { contact, neighborhoods } from '../lib/data'
import { studioImages } from '../lib/studio-images'
import { buildBreadcrumbSchema } from '../lib/schemas'

const termClass = 'eyebrow flex items-center gap-2 text-[#85452f]'
const valueClass = 'mt-2 font-display text-[clamp(1.25rem,2.2vw,1.75rem)] font-bold leading-[1.15] tracking-[-0.015em] text-[#342b24] [overflow-wrap:anywhere]'
const noteClass = 'mt-1 font-body text-[1rem] text-[#655442]'

export default function Contact() {
  usePageColor(pageColors.sand)
  useSeo({
    title: 'Dallas Studio Directions & Contact',
    description: 'Find Legacy Music Group at 2815 Main St, Suite A, in Deep Ellum, Dallas. Get Google or Apple Maps directions and email the studio for session dates.',
    path: '/contact',
  })

  return (
    <div className="pt-20">
      <JsonLd id="contact-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])} />

      <PageOpener
        title="Visit the studio"

        image={studioImages.frontDoor}
        shape="arch"
        focus="object-[50%_40%]"
        cta={null}
      >
        <dl className="mt-10 grid max-w-[36rem] grid-cols-1 gap-x-10 border-t border-[rgba(52,43,36,0.14)] sm:grid-cols-2">
          <div className="border-b border-[rgba(52,43,36,0.14)] py-5 sm:col-span-2">
            <dt className={termClass}>
              <MapPin size={13} aria-hidden="true" />
              Studio
            </dt>
            <dd>
              <p className={valueClass}>{contact.addressLine1}</p>
              <p className={noteClass}>{contact.addressLine2}</p>
            </dd>
          </div>
          <div className="border-b border-[rgba(52,43,36,0.14)] py-5 sm:col-span-2">
            <dt className={termClass}>
              <Mail size={13} aria-hidden="true" />
              Email
            </dt>
            <dd>
              <a href={`mailto:${contact.email}`} className={`${valueClass} inline-flex min-h-11 items-center text-[1.05rem] sm:text-[1.15rem] transition-colors duration-300 hover:text-[#85452f]`}>
                {contact.email}
              </a>
              <CopyAddress />
              <p className={noteClass}><Link className="journey-link" to="/book">How to book a session</Link></p>
            </dd>
          </div>
        </dl>
        <div className="mt-7 flex flex-wrap gap-x-8 gap-y-2" aria-label="Studio directions">
          <a className="journey-link" href={contact.maps.google}>Google Maps directions</a>
          <a className="journey-link" href={contact.maps.apple}>Apple Maps directions</a>
        </div>
      </PageOpener>
      <section className="studio-shell arrival-details" id="arrival" aria-label="Arrival information">
        <div>
          <h2>Parking and load-in</h2>
          <p>Look for Suite A on Main Street in Deep Ellum. There are meters on the street and paid lots nearby. Check posted hours and rates when you park.</p>
          <p>Taking the train? Check the DART Green Line before you leave.</p>
          <div className="transit-stops flex flex-wrap gap-x-6"><a className="arrival-transit" href="https://www.dart.org/guide/transit-and-use/rail/rail-station-detail/deep-ellum-station">Deep Ellum Station</a><a className="arrival-transit" href="https://www.dart.org/guide/transit-and-use/rail/rail-station-detail/baylor-university-medical-center-station">Baylor University Medical Center Station</a></div>
          <p>Bringing amps or drums? Email us before the session to arrange entry and unloading.</p>
          <Link to="/faq" className="journey-link">First visit questions</Link>
        </div>
        <nav aria-label="Getting to Deep Ellum">
          <h2>Getting here</h2>
          {neighborhoods.map(place => (
            <Link key={place.slug} to={'/neighborhoods/' + place.slug}>
              {place.slug === 'deep-ellum' ? 'Finding the studio in Deep Ellum' : 'From ' + place.name}
            </Link>
          ))}
        </nav>
      </section>

    </div>
  )
}
