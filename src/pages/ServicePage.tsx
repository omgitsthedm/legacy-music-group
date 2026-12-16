import StudioReview from '../components/StudioReview'
import { Link, useParams } from 'react-router-dom'
import { Check, ChevronLeft } from 'lucide-react'
import FaqList from '../components/FaqList'
import { serviceDraft } from '../lib/handoff'
import { GuideLink } from '../components/GuideLink'
import SoundBlocks from '../components/SoundBlocks'
import ScrollReveal from '../components/ScrollReveal'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { services } from '../lib/data'
import { buildBreadcrumbSchema, buildFaqSchema, buildServiceSchema } from '../lib/schemas'
import { describeImage, photoSources, studioImages } from '../lib/studio-images'

const openingTones = new Map<string, string>([
  ['artist-development', pageColors.sand],
  ['audiobooks', pageColors.sand],
  ['band-recording', pageColors.biscuit],
  ['mixing-mastering', pageColors.sage],
  ['music-production', pageColors.biscuit],
  ['podcasts', pageColors.sand],
  ['singer-songwriter', pageColors.sage],
  ['voiceover', pageColors.linen],
])

const searchSummary: Record<string, string> = {
  'artist-development': 'Plan a single, budget for artwork and map out release dates in a $99 music business consultation at Legacy Music Group in Dallas.',
  audiobooks: 'Narrate your audiobook in an isolated Dallas booth. Bring a sample chapter and word count. Check recording rates and ask for a separate editing quote.',
  'band-recording': 'Book band tracking or overdubs in Deep Ellum, Dallas. Tour Control Room A, check the gear list and plan inputs and load-in before your session.',
  'mixing-mastering': 'Mixing starts at $150 and mastering is $30 at Legacy Music Group in Dallas. See which files to send and request a quote for your release.',
  'music-production': 'Work one-on-one with a Dallas producer on a $500 custom beat. Send a reference, tempo and deadline. Confirm files, rights and revisions before booking.',
  podcasts: 'Record a podcast in Deep Ellum, Dallas. Recording + Mixing is $100 an hour with a two-hour minimum. Plan an interview and request an editing quote.',
  'r-and-b': 'Track a lead, build harmonies and add background vocals in a Dallas vocal booth. Hear the takes in Control Room A and ask about available dates.',
  'rap-recording': 'Record rap vocals, doubles and ad-libs over a stereo beat or stems in Deep Ellum, Dallas. Recording + Mixing starts at $200 for two hours.',
  'singer-songwriter': 'Turn a voice memo into a piano or guitar demo in Deep Ellum. Tour the B Room, check the two-hour rate and email the Dallas studio with your dates.',
  voiceover: 'Record a commercial, a timed read or narration for film and TV in a Dallas vocal booth. Send your script length, timing and delivery deadline.',
}

const serviceStories: Record<string, {
  caption: string; review: 'dallas' | 'lounge' | 'music' | 'booking'
  related: string; label: string; photo: keyof typeof studioImages
}> = {
  audiobooks: { caption: 'The narration booth', review: 'booking', related: '/spoken-word', label: 'Other spoken-word sessions', photo: 'controlRoomA' },
  'band-recording': { caption: 'Control Room A', review: 'music', related: '/gear', label: 'Check the gear list', photo: 'bRoomKeys' },
  'singer-songwriter': { caption: 'Piano and guitar in the B Room', review: 'dallas', related: '/services/music-production', label: 'Develop an arrangement', photo: 'vocalMic' },
  'mixing-mastering': { caption: 'At the desk in Control Room A', review: 'music', related: '/blog/mixing-mastering-pricing-dallas', label: 'How to budget a mix', photo: 'outboardRack' },
  'music-production': { caption: 'The B Room production desk', review: 'music', related: '/services/singer-songwriter', label: 'Start with a demo', photo: 'bRoomKeys' },
  'rap-recording': { caption: 'Mic and pop filter in the booth', review: 'music', related: '/blog/rap-recording-dallas', label: 'Preparing stems and doubles', photo: 'controlRoomConsole' },
  'r-and-b': { caption: 'Vocal microphone', review: 'booking', related: '/services/singer-songwriter', label: 'Record a stripped-back demo', photo: 'bRoom' },
  podcasts: { caption: 'Control Room A at night', review: 'lounge', related: '/contact', label: 'Directions for your guests', photo: 'loungeDay' },
  voiceover: { caption: 'Inside the vocal booth', review: 'booking', related: '/services/audiobooks', label: 'Long-form narration', photo: 'vocalMic' },
  'artist-development': { caption: 'The studio lounge', review: 'dallas', related: '/blog/artist-development-dallas-choosing-studio', label: 'Planning your release', photo: 'bRoomKeys' },
}

export default function ServicePage() {
  const { slug } = useParams()
  const tone = openingTones.get(slug ?? '') ?? pageColors.oat
  usePageColor(tone)
  const service = services.find((s) => s.slug === slug)

  useSeo({
    title: service ? service.name : 'Service',
    description: service
      ? searchSummary[service.slug] ?? service.oneLiner
      : 'Service page.',
    path: service ? `/services/${service.slug}` : '/services',
    ogImage: service?.image,
  })

  if (!service) {
    return (
      <div className="pt-40 pb-20 text-center px-4">
        <h1 className="font-display text-3xl text-[#342b24]">Service not found</h1>
        <Link to="/services" className="mt-4 inline-block text-[#85452f] hover:underline">
          Back to services
        </Link>
      </div>
    )
  }

  const { href: inquiry, guide } = serviceDraft(service.slug, service.shortName)
  const story = serviceStories[service.slug]
  const heroImage = describeImage(service.hero, service.name)

  return (
    <div className="pt-20" data-scene-color={tone}>
      <JsonLd
        id={`service-${service.slug}`}
        data={buildServiceSchema({
          name: service.name,
          slug: service.slug,
          description: service.oneLiner,
          photo: heroImage.src,
          startingPrice: service.category === 'production' ? undefined : service.startingPrice.replace(/[^\d.]/g, '') || undefined,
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

      <section className="service-spread studio-shell">
        <div className="service-lead">
          <Link to="/services" className="journey-link"><ChevronLeft size={16} aria-hidden="true"/>All services</Link>
          <h1 data-speakable>{service.name}</h1>
          <p>{service.oneLiner}</p>
          <div className="service-inquire">
            <a href={inquiry} data-legacy-event="booking_start" className="btn-gold btn-press font-body">
              Email the studio
            </a>
            <GuideLink session={guide}/>
          </div>
          <Link className="service-rate" to="/pricing">
            {service.startingPrice}{service.startingPrice.includes('/hr') && ' · Two-hour minimum'}
          </Link>
        </div>
        <figure>
          <div className="frame frame-soft aspect-[4/3]">
            <img src={heroImage.src} srcSet={photoSources(heroImage)}
              sizes="(min-width: 1440px) 675px, (min-width: 900px) 45vw, 90vw"
              alt={heroImage.alt} width={heroImage.width} height={heroImage.height}
              className="brand-photo h-full w-full object-cover" fetchPriority="high" decoding="async"/>
          </div>
          <figcaption><SoundBlocks variant="strip"/><span>{story.caption}</span></figcaption>
        </figure>
      </section>

      <section className="pb-12 px-[clamp(1.25rem,5vw,4rem)]">
        <div className="mx-auto max-w-[800px] space-y-6">
          <ScrollReveal>
            <p data-speakable className="font-body text-[1.1rem] text-[#342b24] leading-[1.7]">
              {service.intro}
            </p>
          </ScrollReveal>
          {service.body.map((p, i) => (
            <ScrollReveal key={i} delay={i * 60}>
              <p className="font-body text-[1rem] text-[#655442] leading-[1.7]">{p}</p>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <section className="px-[clamp(1.25rem,5vw,4rem)] py-12">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-16 gap-y-6 border-t border-[rgba(52,43,36,0.14)] pt-12 lg:grid-cols-[4fr_8fr]">
          <h2 data-speakable className="reveal font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-extrabold leading-[1] tracking-[-0.025em] text-[#342b24]">
            Plan your session
          </h2>
          <ul className="reveal max-w-[44rem] divide-y divide-[rgba(52,43,36,0.1)]">
            {service.whatsIncluded.map((f) => (
              <li key={f} className="flex items-start gap-4 py-4">
                <Check size={18} className="mt-1 shrink-0 text-[#85452f]" aria-hidden="true" />
                <span className="font-body text-[1.05rem] leading-[1.6] text-[#342b24]">{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-[clamp(1.25rem,5vw,4rem)] py-12">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-16 gap-y-6 border-t border-[rgba(52,43,36,0.14)] pt-12 lg:grid-cols-[4fr_8fr]">
          <h2 data-speakable className="reveal font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-extrabold leading-[1] tracking-[-0.025em] text-[#342b24]">
            Session questions
          </h2>
          <div className="reveal">
            <FaqList faqs={service.faqs} />
          </div>
        </div>
      </section>

      <div className="studio-shell mb-12">
        <div className="proof-row">
          <StudioReview review={story.review} />
          <nav aria-label="Session resources">
            <Link to={story.related}>{story.label}</Link>
            <Link to="/reviews">More studio reviews</Link>
            <Link to="/faq">Booking questions</Link>
          </nav>
        </div>
      </div>
      <CloseCall
        ctaHref={inquiry}
        title={service.category === 'production' ? 'Request a quote' : service.slug === 'artist-development' ? 'Plan a consultation' : 'Book studio time'}
        voice={service.category === 'production' ? 'Send a reference and your deadline.' : service.slug === 'artist-development' ? 'Tell us about your release and what you’d like to discuss.' : 'Email your preferred dates and what you plan to record.'}
        image={studioImages[story.photo]}
        shape="pill"
        secondary={{ to: '/pricing', label: 'See every rate' }}
      />
    </div>
  )
}
