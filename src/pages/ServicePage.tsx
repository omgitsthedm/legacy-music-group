import { useContext } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check, ChevronLeft } from 'lucide-react'
import FaqList from '../components/FaqList'
import { BookingContext } from '../lib/booking-context'
import ScrollReveal from '../components/ScrollReveal'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { services, engineers } from '../lib/data'
import { buildBreadcrumbSchema, buildFaqSchema, buildServiceSchema } from '../lib/schemas'
import { describeImage, studioImages } from '../lib/studio-images'

export default function ServicePage() {
  usePageColor(pageColors.ink2)
  const { slug } = useParams()
  const { openBooking } = useContext(BookingContext)
  const service = services.find((s) => s.slug === slug)

  useSeo({
    title: service ? service.name : 'Service',
    description: service
      ? `${service.name} at Legacy Music Group in Deep Ellum. ${service.oneLiner}`
      : 'Service page.',
    path: service ? `/services/${service.slug}` : '/services',
    ogImage: service?.image,
  })

  if (!service) {
    return (
      <div className="pt-40 pb-20 text-center px-4">
        <h1 className="font-display text-3xl text-[#F5F0E8]">Service not found</h1>
        <Link to="/services" className="mt-4 inline-block text-[#F2B11F] hover:underline">
          Back to services
        </Link>
      </div>
    )
  }

  const recommendedEngineers = engineers.filter((e) =>
    service.recommendedEngineerIds.includes(e.id),
  )
  const heroImage = describeImage(service.hero, service.name)

  return (
    <div className="pt-20">
      <JsonLd
        id={`service-${service.slug}`}
        data={buildServiceSchema({
          name: service.name,
          slug: service.slug,
          description: service.oneLiner,
          startingPrice: service.startingPrice.replace(/[^\d.]/g, '') || undefined,
          faqs: service.faqs,
        })}
      />
      <JsonLd id={`service-${service.slug}-faq`} data={buildFaqSchema(service.faqs)} />
      <JsonLd
        id={`service-${service.slug}-breadcrumb`}
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
          { name: service.shortName, path: `/services/${service.slug}` },
        ])}
      />

      <section className="pt-[clamp(4rem,8vw,6rem)] pb-12 px-[clamp(1.25rem,5vw,4rem)]">
        <div className="mx-auto max-w-[900px]">
          <ScrollReveal>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 font-body text-[0.9rem] text-[#A9A3B8] hover:text-[#F5F0E8] transition-colors duration-300 mb-6"
            >
              <ChevronLeft size={16} aria-hidden="true" /> All Services
            </Link>
            <span className="block eyebrow text-[#F2B11F]">
              {service.category === 'recording' ? 'Recording' : service.category === 'production' ? 'Production' : 'Creative Services'}
            </span>
            <h1
              data-speakable
              className="mt-4 font-display text-[clamp(2.75rem,6vw,5.5rem)] font-extrabold leading-[0.92] text-[#F5F0E8]"
            >
              {service.name}
            </h1>
            <p className="font-voice mt-5 max-w-[32rem] text-[clamp(1.4rem,2.3vw,1.95rem)] leading-[1.22] text-[rgba(245,240,232,0.92)]">
              {service.oneLiner}
            </p>
            <div className="mt-7 flex items-center gap-4 flex-wrap">
              <button
                onClick={openBooking}
                className="btn-gold btn-press font-body"
              >
                Book a session
              </button>
              <span className="font-body text-[0.9rem] text-[#A9A3B8]">
                Published rate: <span className="text-[#F5F0E8] font-medium">{service.startingPrice}</span>
              </span>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-12">
        <div className="mx-auto max-w-[900px]">
          <ScrollReveal>
            <div className="frame frame-arch frame-ring aspect-[4/3] bg-[#15111C] sm:aspect-[16/9]">
              <img
                src={heroImage.src}
                alt={heroImage.alt}
                width={heroImage.width}
                height={heroImage.height}
                className="h-full w-full object-cover"
                fetchPriority="high"
                decoding="async"
              />
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="pb-12 px-[clamp(1.25rem,5vw,4rem)]">
        <div className="mx-auto max-w-[800px] space-y-6">
          <ScrollReveal>
            <p data-speakable className="font-body text-[1.1rem] text-[#F5F0E8] leading-[1.7]">
              {service.intro}
            </p>
          </ScrollReveal>
          {service.body.map((p, i) => (
            <ScrollReveal key={i} delay={i * 60}>
              <p className="font-body text-[1rem] text-[#A9A3B8] leading-[1.7]">{p}</p>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <section className="px-[clamp(1.25rem,5vw,4rem)] py-12">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-16 gap-y-6 border-t border-[rgba(245,240,232,0.14)] pt-12 lg:grid-cols-[4fr_8fr]">
          <h2 data-speakable className="reveal font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-extrabold leading-[1] tracking-[-0.025em] text-[#F5F0E8]">
            Plan your session
          </h2>
          <ul className="reveal max-w-[44rem] divide-y divide-[rgba(245,240,232,0.1)]">
            {service.whatsIncluded.map((f) => (
              <li key={f} className="flex items-start gap-4 py-4">
                <Check size={18} className="mt-1 shrink-0 text-[#F2B11F]" aria-hidden="true" />
                <span className="font-body text-[1.05rem] leading-[1.6] text-[#F5F0E8]">{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {recommendedEngineers.length > 0 && (
        <section className="py-12 px-[clamp(1.25rem,5vw,4rem)]">
          <div className="mx-auto max-w-[900px]">
            <ScrollReveal>
              <h2
                data-speakable
                className="eyebrow text-[#F2B11F] mb-6"
              >
                Meet the Team
              </h2>
              <ul className="border-t border-[rgba(245,240,232,0.14)]">
                {recommendedEngineers.map((eng) => {
                  const photo = describeImage(eng.image, `${eng.name} at Legacy Music Group`)
                  return (
                    <li key={eng.id} className="border-b border-[rgba(245,240,232,0.14)]">
                      <Link to={`/engineers/${eng.id}`} className="group flex items-center gap-5 py-4">
                        <div className="aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-md bg-[#15111C] sm:w-36">
                          <img
                            src={photo.src}
                            alt={photo.alt}
                            width={photo.width}
                            height={photo.height}
                            className="h-full w-full object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-[1.5rem] leading-[1.1] text-[#F5F0E8] transition-colors duration-300 group-hover:text-[#F2B11F]">
                            {eng.name}
                          </h3>
                          <p className="mt-1 font-body text-[0.8rem] uppercase tracking-[1px] text-[#A9A3B8]">
                            {eng.specialty}
                          </p>
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </ScrollReveal>
          </div>
        </section>
      )}

      <section className="px-[clamp(1.25rem,5vw,4rem)] py-12">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-16 gap-y-6 border-t border-[rgba(245,240,232,0.14)] pt-12 lg:grid-cols-[4fr_8fr]">
          <h2 data-speakable className="reveal font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-extrabold leading-[1] tracking-[-0.025em] text-[#F5F0E8]">
            Frequently asked
          </h2>
          <div className="reveal">
            <FaqList faqs={service.faqs} />
          </div>
        </div>
      </section>

      <CloseCall
        eyebrow="Book the room"
        title={<>Ready to book<br />{service.shortName.toLowerCase()}?</>}
        voice="Check the session options, then confirm the work your project needs."
        image={studioImages.isoBoothMic}
        shape="pill"
        secondary={{ to: '/pricing', label: 'See every rate' }}
      />
    </div>
  )
}
