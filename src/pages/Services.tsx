import { BOOKING_HANDOFF_URL } from '../lib/handoff'
import { GuideLink } from '../components/GuideLink'
import { Link } from 'react-router-dom'
import ScrollReveal from '../components/ScrollReveal'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pricing, services as genreServices } from '../lib/data'
import { buildBreadcrumbSchema, buildServiceSchema, buildItemListSchema } from '../lib/schemas'
import { describeImage, photoSources, studioImages, type StudioImage } from '../lib/studio-images'
import PageOpener from '../components/PageOpener'
import Frame from '../components/Frame'
import { pageColors, usePageColor } from '../lib/page-theme'

interface Offering {
  title: string
  body: string
  features: string[]
  image: StudioImage
  focus?: string
}

const services: Offering[] = [
  {
    title: 'Recording',
    body: 'Studio sessions range from close-miked narration and solo vocals to instrument tracking and full-band recording.',
    features: ['Vocal tracking', 'Instrument recording', 'Full band sessions', 'Pro Tools & Logic Pro'],
    image: studioImages.controlRoomConsole,
  },
  {
    title: 'Mixing & Mastering',
    body: 'Bring the recorded parts together, then prepare the final mix for delivery. Mixing and mastering are separate services. Share your tracks, references, and deadline for a quote.',
    features: ['Mixing from $150', 'Mastering listed at $30', 'Agree on revisions', 'Confirm files and delivery'],
    image: studioImages.outboardRack,
  },
  {
    title: 'Music & Visual Packages',
    body: 'Plan the song and its visual side together. Published packages combine studio time, mixes, masters, and artwork. Larger options add a consultation, photos, and video.',
    features: ['Studio time', 'Mixes and masters', 'Cover art', 'Compare package details'],
    image: studioImages.muralHallway,
    focus: 'object-[74%_50%]',
  },
]

export default function ServicesPage() {
  usePageColor(pageColors.sage)

  useSeo({
    title: 'Recording & Mixing Services in Dallas',
    description:
      'Compare music recording, mixing, mastering, voiceover, audiobook narration and podcast sessions at Legacy Music Group in Deep Ellum, Dallas.',
    path: '/services',
  })

  return (
    <div className="pt-20">
      <JsonLd
        id="services-breadcrumb"
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
        ])}
      />
      <JsonLd
        id="services-list"
        data={buildItemListSchema(
          'Services at Legacy Music Group',
          genreServices.map((s) => ({ name: s.name, url: `/services/${s.slug}` })),
        )}
      />
      {genreServices.map((s) => (
        <JsonLd
          key={s.slug}
          id={`service-${s.slug}-overview`}
          data={buildServiceSchema({
            name: s.name,
            slug: s.slug,
            description: s.oneLiner,
            photo: s.hero,
          })}
        />
      ))}

      <PageOpener
        title="Studio services"
        body="Record a band, a vocal or a podcast in Deep Ellum, Dallas. Our isolated booth is available for voiceover and audiobook narration. We also mix and master tracks recorded elsewhere."
        image={studioImages.isoBoothMic}
        shape="pill"
        secondary={{ to: '/pricing', label: 'See every rate' }}
      />
      <nav aria-label="Recording disciplines" className="studio-shell mb-12 flex flex-wrap gap-x-8">
        <Link className="studio-inline-link" to="/music">Music recording</Link>
        <Link className="studio-inline-link" to="/spoken-word">Spoken-word recording</Link>
        <GuideLink/>
      </nav>

      {/* The three kinds of work, each beside a room it happens in */}
      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(5rem,11vw,9rem)]">
        <div className="mx-auto max-w-[1400px] space-y-[clamp(4rem,9vw,7.5rem)]">
          {services.map((service, i) => (
            <ScrollReveal key={service.title}>
              <article className="grid grid-cols-1 items-center gap-x-16 gap-y-8 lg:grid-cols-12">
                <figure className={`lg:col-span-7 ${i % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <Frame image={service.image} shape={i % 2 === 1 ? 'pill' : 'arch'} ring={i === 0} className="aspect-[4/3] w-full sm:aspect-[3/2]" imgClassName={service.focus ?? ''} sizes="(min-width: 1024px) 55vw, 90vw" />
                </figure>
                <div className="lg:col-span-5">
                  <h2 className="font-display text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.04] tracking-[-0.02em] text-[#342b24]">
                    {service.title}
                  </h2>
                  <p className="mt-5 font-body text-[1rem] leading-[1.75] text-[rgba(52,43,36,0.72)]">
                    {service.body}
                  </p>
                  <ul className="mt-7 border-t border-[rgba(52,43,36,0.14)]">
                    {service.features.map((feature) => (
                      <li
                        key={feature}
                        className="border-b border-[rgba(52,43,36,0.14)] py-3 font-body text-base text-[#342b24]"
                      >
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <a
                    data-rate={service.title === 'Recording' ? 'hourly' : service.title === 'Mixing & Mastering' ? 'mix' : 'packages'}
                    href={BOOKING_HANDOFF_URL.split('?')[0] + '?subject=' + encodeURIComponent(service.title + ' inquiry') + '&body=' + encodeURIComponent('Hi Legacy, I’m interested in ' + service.title + '.\r\n\r\nProject: \r\nPreferred dates: \r\nDeadline: ')}
                    data-legacy-event="booking_start"
                    className="link-underline mt-7 inline-flex items-center pb-1 font-body text-[1rem] font-medium text-[#342b24]"
                  >
                    Email about this service
                  </a>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Genre and format pages, listed like a rate card */}
      <section className="bg-[#e8dcc5] px-[clamp(1.25rem,5vw,4rem)] py-[clamp(5rem,11vw,9rem)]">
        <div className="mx-auto max-w-[1400px]">
          <ScrollReveal>
            <span className="eyebrow text-[#85452f]">
              Sessions
            </span>
            <h2 className="mt-2 max-w-[20ch] font-display text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02] tracking-[-0.02em] text-[#342b24]">
              Session formats
            </h2>
            <p className="mt-5 max-w-[36rem] font-body text-[1rem] leading-[1.7] text-[#655442]">
              Choose what you’re making to see rates, what to bring and how to book.
            </p>
          </ScrollReveal>

          <ScrollReveal>
            <ul className="mt-12 border-t border-[rgba(52,43,36,0.14)]">
              {genreServices.map((s) => {
                const photo = describeImage(s.image, s.name)
                return (
                  <li key={s.slug} className="border-b border-[rgba(52,43,36,0.14)]">
                    <Link
                      to={`/services/${s.slug}`}
                      className="group grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-5 gap-y-2 py-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-8 lg:grid-cols-[11rem_minmax(0,4fr)_minmax(0,5fr)_minmax(8.5rem,2fr)] lg:py-6"
                    >
                      <div className="frame frame-pill row-span-3 aspect-[4/3] self-start bg-[#dfd0b6] lg:row-span-1 lg:self-center">
                        <img
                          src={photo.src}
                          srcSet={photoSources(photo)}
                          sizes="(min-width: 1024px) 176px, (min-width: 640px) 144px, 88px"
                          alt=""
                          width={photo.width}
                          height={photo.height}
                          className="h-full w-full object-cover studio-image-hover group-hover:scale-[1.05]"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                      <h3 className="font-display text-[clamp(1.5rem,2.6vw,2.25rem)] leading-[1.08] text-[#342b24] transition-colors duration-300 group-hover:text-[#85452f]">
                        {s.shortName}
                      </h3>
                      <p className="font-body text-base leading-[1.6] text-[#655442]">{s.oneLiner}</p>
                      <p className="font-body text-base font-medium tabular-nums text-[#342b24] lg:text-right">
                        {s.startingPrice}
                      </p>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </ScrollReveal>
        </div>
      </section>

      {/* Published rate table. */}
      <section className="px-[clamp(1.25rem,5vw,4rem)] py-[clamp(5rem,11vw,9rem)]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-[5fr_7fr]">
          <ScrollReveal>
            <h2 className="font-display text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02] tracking-[-0.02em] text-[#342b24]">
              Session Rates
            </h2>
            <p className="mt-5 max-w-[26rem] font-body text-[1rem] leading-[1.7] text-[#655442]">
              Recording + Mixing is $100 an hour with a two-hour minimum. Standalone mixing, mastering and production have separate rates.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a
                href={BOOKING_HANDOFF_URL}
                data-legacy-event="booking_start"
                className="btn-gold btn-press font-body"
              >
                Email the studio
              </a>
              <Link
                to="/pricing"
                className="link-underline inline-flex items-center pb-1 font-body text-[1rem] font-medium text-[#342b24]"
              >
                See full pricing
              </Link>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={60}>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[rgba(52,43,36,0.28)]">
                  <th scope="col" className="pb-3 pr-4 font-body text-base font-semibold text-[#655442]">
                    Service
                  </th>
                  <th scope="col" className="pb-3 pr-4 font-body text-base font-semibold text-[#655442]">
                    Rate
                  </th>
                  <th scope="col" className="pb-3 font-body text-base font-semibold text-[#655442]">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody>
                {pricing.map((row) => (
                  <tr key={row.service} className="border-b border-[rgba(52,43,36,0.14)]">
                    <th scope="row" className="py-4 pr-4 font-display text-[clamp(1.2rem,2vw,1.6rem)] font-normal leading-[1.15] text-[#342b24]">
                      {row.service}
                    </th>
                    <td className="py-4 pr-4 font-body text-[1rem] font-medium tabular-nums text-[#342b24]">
                      {row.withEngineer}
                    </td>
                    <td className="py-4 font-body text-base text-[#655442]">{row.withoutEngineer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollReveal>
        </div>
      </section>
    </div>
  )
}
