import { Link, useParams } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import PageOpener from '../components/PageOpener'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { contact, neighborhoods } from '../lib/data'
import { buildBreadcrumbSchema, buildPlaceSchema } from '../lib/schemas'
import { studioImages } from '../lib/studio-images'

const journeys: Record<string, { title: string; note: string; related: string; action: string; photo: keyof typeof studioImages }> = {
  'deep-ellum': { title: 'On Main Street', note: 'Use Suite A in your directions. If you have instruments to unload, arrange entry before you park.', related: '/blog/recording-studios-in-deep-ellum-guide', action: 'Comparing studios in Deep Ellum', photo: 'controlRoomA' },
  uptown: { title: 'Coming after work', note: 'For a voice session after work, send your word count before leaving Uptown. Confirm the start time in Dallas and check the return trip if you’re taking transit.', related: '/services/voiceover', action: 'Prepare a commercial read', photo: 'vocalMic' },
  'bishop-arts': { title: 'Bringing a demo from Oak Cliff', note: 'A rehearsal take on your phone is fine. If you’re coming from Bishop Arts with a guitar, ask about the B Room before packing a full setup.', related: '/services/singer-songwriter', action: 'Plan a demo with piano or guitar', photo: 'bRoomKeys' },
  plano: { title: 'Before leaving Plano', note: 'If you’ve already tracked the song at home, ask whether a file transfer will cover the mix. If you’re coming in to replace a vocal, bring a rough mix as well as the beat.', related: '/services/mixing-mastering', action: 'What to send for a mix', photo: 'outboardRack' },
  frisco: { title: 'One trip for the band', note: 'Coming down from Frisco for a full band date? Send a stage plot or list of inputs ahead of time. Confirm which amps and drums to bring and where to unload them.', related: '/services/band-recording', action: 'Plan the band setup', photo: 'controlRoomConsole' },
  richardson: { title: 'Arriving separately', note: 'If you’re meeting a guest in Dallas for a podcast, share the Suite A address and agree on a meeting time before the first take. Ask about separate tracks when you send the guest count.', related: '/services/podcasts', action: 'Prepare for an interview', photo: 'loungeDay' },
}

export default function NeighborhoodPage() {
  usePageColor(pageColors.oat)
  const { slug } = useParams()
  const place = neighborhoods.find((n) => n.slug === slug)

  useSeo({
    title: !place ? 'Neighborhood' : place.slug === 'deep-ellum'
      ? 'Deep Ellum Recording Studio Directions'
      : 'From ' + place.name + ' to Our Deep Ellum Studio',
    description: place
      ? `Recording for artists from ${place.fullName} at Legacy Music Group in Deep Ellum, Dallas. Plan your session at 2815 Main St, Suite A.`
      : 'Neighborhood page.',
    path: place ? `/neighborhoods/${place.slug}` : '/neighborhoods',
  })

  if (!place) {
    return (
      <div className="pt-20">
        <PageOpener eyebrow="Not found" title="Neighborhood not found" voice="Visit the studio’s contact page for directions." cta={null} secondary={{ to: '/', label: 'Back home' }} />
      </div>
    )
  }

  const trip = journeys[place.slug]
  const photo = studioImages[trip.photo]

  return (
    <div className="pt-20">
      <JsonLd
        id={`neighborhood-${place.slug}-place`}
        data={buildPlaceSchema({
          name: place.name,
          slug: place.slug,
          description: place.oneLiner,
          containedInPlace: 'Dallas-Fort Worth Metroplex',
          geo: place.geo,
        })}
      />
      <JsonLd
        id={`neighborhood-${place.slug}-breadcrumb`}
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Directions', path: '/contact' },
          { name: place.name, path: `/neighborhoods/${place.slug}` },
        ])}
      />

      <PageOpener
        eyebrow={place.driveTime}
        title={place.slug === 'deep-ellum' ? 'The studio on Main Street' : <>Getting here from {place.name}</>}
        image={photo}
        shape="arch"
        focus="object-[50%_40%]"
        body={trip.note}
        secondary={{ to: '/contact', label: 'Parking and directions' }}
        back={{ to: '/contact#arrival', label: 'Directions' }}
        headlineProps={{ 'data-speakable': true }}
      />

      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(3rem,6vw,5rem)]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-16 gap-y-10 border-t border-[rgba(52,43,36,0.14)] pt-[clamp(3rem,6vw,5rem)] lg:grid-cols-[4fr_8fr]">
          <div className="reveal lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow flex items-center gap-2 text-[#85452f]">
              <MapPin size={13} aria-hidden="true" />
              Studio location
            </p>
            <h2 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-[#342b24]">
              {trip.title}
            </h2>
          </div>
          <div className="max-w-[44rem] space-y-6">
            <p data-speakable className="reveal font-voice text-[clamp(1.35rem,2vw,1.7rem)] leading-[1.3] text-[#342b24]">
              {place.intro}
            </p>
            <div className="arrival-links">
              <a className="journey-link" href={contact.maps.google}>Google Maps</a>
              <a className="journey-link" href={contact.maps.apple}>Apple Maps</a>
            </div>
            <Link className="journey-link" to={trip.related}>{trip.action}</Link>
            {place.body.slice(0, 1).map((p, i) => (
              <p key={i} className="reveal font-body text-[1.05rem] leading-[1.75] text-[rgba(52,43,36,0.72)]">{p}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(2rem,4vw,3rem)]">
        <div className="mx-auto max-w-[1400px] border-t border-[rgba(52,43,36,0.14)] pt-10">
          <h2 data-speakable className="eyebrow reveal text-[#85452f]">
            Quick reference
          </h2>
          <dl className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {place.highlights.map((h) => (
              <div key={h.label} className="reveal border-b border-[rgba(52,43,36,0.14)] py-6 sm:pr-8">
                <dt className="font-body text-base text-[#655442]">{h.label}</dt>
                <dd className="mt-2 font-display text-[1.2rem] font-bold leading-[1.2] tracking-[-0.015em] text-[#342b24]">{h.detail}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <Link to="/services" className="link-live inline-flex min-h-11 items-center font-body text-base font-medium text-[#342b24]">See services</Link>
            <Link to="/pricing" className="link-live inline-flex min-h-11 items-center font-body text-base font-medium text-[#342b24]">See pricing</Link>
          </div>
        </div>
      </section>

      <CloseCall
        image={studioImages.isoBoothMic}
        shape="pill"

      />
    </div>
  )
}
