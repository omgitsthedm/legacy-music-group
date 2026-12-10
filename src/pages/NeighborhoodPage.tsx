import { Link, useParams } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import PageOpener from '../components/PageOpener'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { neighborhoods } from '../lib/data'
import { buildBreadcrumbSchema, buildPlaceSchema } from '../lib/schemas'
import { describeImage, studioImages } from '../lib/studio-images'

export default function NeighborhoodPage() {
  usePageColor(pageColors.ink2)
  const { slug } = useParams()
  const place = neighborhoods.find((n) => n.slug === slug)

  useSeo({
    title: place ? `Recording Studio Near ${place.name}` : 'Neighborhood',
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

  const photo = place.image ? describeImage(place.image, 'Legacy Music Group in Deep Ellum, Dallas.') : studioImages.frontDoor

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
          { name: 'Neighborhoods', path: '/' },
          { name: place.name, path: `/neighborhoods/${place.slug}` },
        ])}
      />

      <PageOpener
        eyebrow={place.driveTime}
        title={<>Recording for {place.fullName}</>}
        voice={place.oneLiner}
        image={photo}
        shape="arch"
        focus="object-[50%_40%]"


        back={{ to: '/', label: 'All neighborhoods' }}
        headlineProps={{ 'data-speakable': true }}
      />

      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(3rem,6vw,5rem)]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-16 gap-y-10 border-t border-[rgba(241,234,223,0.14)] pt-[clamp(3rem,6vw,5rem)] lg:grid-cols-[4fr_8fr]">
          <div className="reveal lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow flex items-center gap-2 text-[#c99b58]">
              <MapPin size={13} aria-hidden="true" />
              From {place.name}
            </p>
            <h2 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.25rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-[#f1eadf]">
              Visiting from {place.name}
            </h2>
          </div>
          <div className="max-w-[44rem] space-y-6">
            <p data-speakable className="reveal font-voice text-[clamp(1.35rem,2vw,1.7rem)] leading-[1.3] text-[#f1eadf]">
              {place.intro}
            </p>
            {place.body.map((p, i) => (
              <p key={i} className="reveal font-body text-[1.05rem] leading-[1.75] text-[rgba(241,234,223,0.72)]">{p}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(2rem,4vw,3rem)]">
        <div className="mx-auto max-w-[1400px] border-t border-[rgba(241,234,223,0.14)] pt-10">
          <h2 data-speakable className="eyebrow reveal text-[#c99b58]">
            Quick reference
          </h2>
          <dl className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {place.highlights.map((h) => (
              <div key={h.label} className="reveal border-b border-[rgba(241,234,223,0.14)] py-6 sm:pr-8">
                <dt className="font-body text-[0.9rem] text-[rgba(241,234,223,0.66)]">{h.label}</dt>
                <dd className="mt-2 font-display text-[1.2rem] font-bold leading-[1.2] tracking-[-0.015em] text-[#f1eadf]">{h.detail}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <Link to="/services" className="link-live font-body text-[0.95rem] font-medium text-[#f1eadf]">See services</Link>
            <Link to="/pricing" className="link-live font-body text-[0.95rem] font-medium text-[#f1eadf]">See pricing</Link>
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
