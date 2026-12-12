import { useParams, Link } from 'react-router-dom'
import { useContext } from 'react'
import { ChevronLeft } from 'lucide-react'
import { BookingContext } from '../lib/booking-context'
import ScrollReveal from '../components/ScrollReveal'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { engineers, services, type Service } from '../lib/data'
import { buildPersonSchema, buildBreadcrumbSchema } from '../lib/schemas'
import { studioImages } from '../lib/studio-images'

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
  usePageColor(pageColors.sage)
  const { id } = useParams()
  const { openBooking } = useContext(BookingContext)
  const engineer = engineers.find((e) => e.id === id)

  useSeo({
    title: engineer ? `${engineer.name} — ${engineer.specialty}` : 'Engineer Not Found',
    description: engineer?.bio ?? 'Engineer profile not found.',
    path: engineer ? `/engineers/${engineer.id}` : '/engineers',
    ogType: 'profile',
  })

  if (!engineer) {
    return (
      <div className="pt-40 pb-20 text-center px-4">
        <h1 className="font-display text-3xl text-[#342b24]">Engineer not found</h1>
        <Link to="/engineers" className="mt-4 inline-block text-[#85452f] hover:underline">
          Back to all engineers
        </Link>
      </div>
    )
  }

  const plate = engineer.id === 'wayne'
    ? { photo:studioImages.bRoomKeys, label:'The piano and guitar in the B Room' }
    : engineer.id === 'terry'
      ? { photo:studioImages.outboardRack, label:'The outboard rack in Control Room A' }
      : { photo:studioImages.controlRoomConsole, label:'The console in Control Room A' }
  const { photo } = plate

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
            className="inline-flex items-center gap-2 font-body text-[0.9rem] text-[#655442] hover:text-[#342b24] transition-colors duration-300 mb-8"
          >
            <ChevronLeft size={16} /> All Engineers
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12 items-start">
            <figure className="lg:col-span-3">
              <div className="frame frame-arch frame-ring aspect-[4/3] bg-[#e8dcc5]">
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
              <figcaption className="mt-2 font-voice italic text-[#655442]">{plate.label}</figcaption>
            </figure>
            <div className="lg:col-span-2 space-y-6">
              <ScrollReveal>
                <span className="eyebrow text-[#85452f]">
                  {engineer.specialty}
                </span>
                <h1 className="mt-3 font-display text-[clamp(2.75rem,5vw,4.5rem)] font-extrabold leading-[0.92] text-[#342b24]">
                  {engineer.name}
                </h1>
                <div className="flex flex-wrap gap-2 mt-4">
                  {engineer.genres.map((genre) => (
                    <span
                      key={genre}
                      className="font-body text-[0.8rem] text-[#655442] bg-[#dfd0b6] border border-[rgba(52,43,36,0.1)] rounded-full px-3 py-1"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
                <button
                  onClick={openBooking}
                  className="btn-gold btn-press mt-6 font-body"
                >
                  Email the studio
                </button>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      <section className="px-[clamp(1.25rem,5vw,4rem)] py-16">
        <div className="mx-auto max-w-[700px]">
          <ScrollReveal>
            <h2 className="eyebrow mb-5 text-[#85452f]">About</h2>
            <p className="font-voice text-[clamp(1.35rem,2vw,1.7rem)] leading-[1.3] text-[#342b24]">
              {engineer.bio}
            </p>
          </ScrollReveal>

          <ScrollReveal delay={100}>
            <div className="mt-10 flex items-center justify-center gap-8 py-6 border-y border-[rgba(52,43,36,0.08)]">
              {Object.entries(engineer.stats).map(([key, value]) => (
                <div key={key} className="text-center">
                  <p className="font-body text-[1.1rem] font-medium text-[#342b24]">{value}</p>
                  <p className="font-body text-[0.75rem] uppercase tracking-[1px] text-[#655442] mt-1">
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
              <h2 className="eyebrow text-[#85452f] mb-5">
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
                      className="group block rounded-lg border border-[rgba(52,43,36,0.14)] bg-[#e8dcc5] p-4 transition-colors duration-300 hover:border-[rgba(242,177,31,0.5)]"
                    >
                      <h3 className="font-body text-[0.95rem] font-medium text-[#342b24] transition-colors duration-300 group-hover:text-[#85452f]">
                        {s.shortName}
                      </h3>
                      <p className="mt-0.5 font-body text-[0.8rem] text-[#655442]">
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



      <CloseCall
        image={studioImages.controlRoomNight}
        shape="pill"
        cta="Email the studio"
        secondary={{ to: '/engineers', label: 'Meet the whole team' }}
      />
    </div>
  )
}
