import { useParams, Link } from 'react-router-dom'
import { useContext } from 'react'
import { Play, ChevronLeft } from 'lucide-react'
import { BookingContext } from '../lib/booking-context'
import ScrollReveal from '../components/ScrollReveal'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { engineers, services, type Service } from '../lib/data'
import { buildPersonSchema, buildBreadcrumbSchema } from '../lib/schemas'
import { describeImage, studioImages } from '../lib/studio-images'

// Precomputed map keyed by slug — O(1) lookup instead of services.find()
// inside the engineer.serviceSlugs.map() (suppresses N+1 false positive
// from static analyzers and is genuinely faster as the catalog grows).
const SERVICES_BY_SLUG: Record<string, Service> = services.reduce(
  (acc, s) => {
    acc[s.slug] = s
    return acc
  },
  {} as Record<string, Service>,
)

export default function EngineerProfile() {
  usePageColor(pageColors.violet)
  const { id } = useParams()
  const { openBooking } = useContext(BookingContext)
  const engineer = engineers.find((e) => e.id === id)

  useSeo({
    title: engineer ? `${engineer.name} — ${engineer.specialty}` : 'Engineer Not Found',
    description: engineer
      ? `${engineer.name}, ${engineer.specialty} at Legacy Music Group in Deep Ellum, Dallas. Read the profile and contact the studio.`
      : 'Engineer profile not found.',
    path: engineer ? `/engineers/${engineer.id}` : '/engineers',
    ogType: 'profile',
  })

  if (!engineer) {
    return (
      <div className="pt-40 pb-20 text-center px-4">
        <h1 className="font-display text-3xl text-[#F5F0E8]">Engineer not found</h1>
        <Link to="/engineers" className="mt-4 inline-block text-[#F2B11F] hover:underline">
          Back to all engineers
        </Link>
      </div>
    )
  }

  const photo = describeImage(engineer.image, `${engineer.name} at Legacy Music Group`)

  return (
    <div className="pt-20">
      <JsonLd id={`engineer-${engineer.id}`} data={buildPersonSchema(engineer)} />
      <JsonLd
        id={`engineer-${engineer.id}-breadcrumb`}
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Engineers', path: '/engineers' },
          { name: engineer.name, path: `/engineers/${engineer.id}` },
        ])}
      />

      <section className="pt-[clamp(3rem,6vw,5rem)] pb-16 px-[clamp(1.25rem,5vw,4rem)]">
        <div className="mx-auto max-w-[1400px]">
          <Link
            to="/engineers"
            className="inline-flex items-center gap-2 font-body text-[0.9rem] text-[#A9A3B8] hover:text-[#F5F0E8] transition-colors duration-300 mb-8"
          >
            <ChevronLeft size={16} /> All Engineers
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-3">
              <div className="frame frame-arch frame-ring aspect-[4/3] bg-[#15111C]">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  className="h-full w-full object-cover"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
            </div>
            <div className="lg:col-span-2 space-y-6">
              <ScrollReveal>
                <span className="eyebrow text-[#F2B11F]">
                  Studio Team
                </span>
                <h1 className="mt-3 font-display text-[clamp(2.75rem,5vw,4.5rem)] font-extrabold leading-[0.92] text-[#F5F0E8]">
                  {engineer.name}
                </h1>
                <div className="flex flex-wrap gap-2 mt-4">
                  {engineer.genres.map((genre) => (
                    <span
                      key={genre}
                      className="font-body text-[0.8rem] text-[#A9A3B8] bg-[#1F1928] border border-[rgba(245,240,232,0.1)] rounded-full px-3 py-1"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
                <button
                  onClick={openBooking}
                  className="btn-gold btn-press mt-6 font-body"
                >
                  Check session options
                </button>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      <section className="px-[clamp(1.25rem,5vw,4rem)] py-16">
        <div className="mx-auto max-w-[700px]">
          <ScrollReveal>
            <h2 className="eyebrow mb-5 text-[#F2B11F]">About</h2>
            <p className="font-voice text-[clamp(1.35rem,2vw,1.7rem)] leading-[1.3] text-[#F5F0E8]">
              {engineer.bio}
            </p>
          </ScrollReveal>

          <ScrollReveal delay={100}>
            <div className="mt-10 flex items-center justify-center gap-8 py-6 border-y border-[rgba(245,240,232,0.08)]">
              {Object.entries(engineer.stats).map(([key, value]) => (
                <div key={key} className="text-center">
                  <p className="font-body text-[1.1rem] font-medium text-[#F5F0E8]">{value}</p>
                  <p className="font-body text-[0.75rem] uppercase tracking-[1px] text-[#A9A3B8] mt-1">
                    {key === 'experience' ? 'Work' : key === 'projects' ? 'Role' : 'Focus'}
                  </p>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {engineer.serviceSlugs.length > 0 && (
        <section className="py-12 px-[clamp(1.25rem,5vw,4rem)]">
          <div className="mx-auto max-w-[700px]">
            <ScrollReveal>
              <h2 className="eyebrow text-[#F2B11F] mb-5">
                Specializes In
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {engineer.serviceSlugs.map((slug) => {
                  const s = SERVICES_BY_SLUG[slug]
                  if (!s) return null
                  return (
                    <Link
                      key={slug}
                      to={`/services/${slug}`}
                      className="group block rounded-lg border border-[rgba(245,240,232,0.14)] bg-[#15111C] p-4 transition-colors duration-300 hover:border-[rgba(242,177,31,0.5)]"
                    >
                      <h3 className="font-body text-[0.95rem] font-medium text-[#F5F0E8] transition-colors duration-300 group-hover:text-[#F2B11F]">
                        {s.shortName}
                      </h3>
                      <p className="mt-0.5 font-body text-[0.8rem] text-[#A9A3B8]">
                        From {s.startingPrice}
                      </p>
                    </Link>
                  )
                })}
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}

      <section className="px-[clamp(1.25rem,5vw,4rem)] py-16">
        <div className="mx-auto max-w-[700px]">
          <ScrollReveal>
            <h2 className="eyebrow mb-2 text-[#F2B11F]">Sound samples</h2>
            <p className="font-body text-[0.85rem] text-[#A9A3B8] mb-8">
              Ask the studio for listening examples that match your project.
            </p>
          </ScrollReveal>
          <div className="space-y-0">
            {engineer.samples.map((sample, i) => (
              <ScrollReveal key={i} delay={i * 80}>
                <div className="group flex items-center gap-4 py-4 border-b border-[rgba(245,240,232,0.08)] hover:bg-[rgba(245,240,232,0.03)] transition-colors duration-300 px-2 -mx-2 rounded-lg cursor-pointer">
                  <button
                    aria-label={`Play sample ${sample.title}`}
                    className="w-10 h-10 rounded-full border border-[#A9A3B8] flex items-center justify-center group-hover:border-[#F2B11F] group-hover:bg-[rgba(242,177,31,0.15)] transition-all duration-300"
                  >
                    <Play size={14} className="text-[#F5F0E8] ml-0.5" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-[1rem] text-[#F5F0E8] truncate">{sample.title}</p>
                    <p className="font-body text-[0.85rem] text-[#A9A3B8]">{sample.artist}</p>
                  </div>
                  <span className="font-body text-[0.85rem] text-[#A9A3B8] shrink-0">{sample.duration}</span>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <CloseCall
        eyebrow="Book the engineer"
        title={<>Work with<br />{engineer.name.split(' ')[0]}.</>}
        voice="Book the hours; the room and the engineer come with them."
        image={studioImages.controlRoomNight}
        shape="pill"
        object={studioImages.cutConsole}
        objectClass="w-[70%] -left-[12%] -bottom-[2%]"
        cta={`Book with ${engineer.name.split(' ')[0]}`}
        secondary={{ to: '/engineers', label: 'Meet the whole team' }}
      />
    </div>
  )
}
