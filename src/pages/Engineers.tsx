import { Link } from 'react-router-dom'
import JsonLd from '../components/JsonLd'
import Frame from '../components/Frame'
import PageOpener from '../components/PageOpener'
import { useSeo } from '../lib/seo'
import { engineers } from '../lib/data'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { describeImage, studioImages } from '../lib/studio-images'
import { pageColors, usePageColor } from '../lib/page-theme'

const shapes = ['arch', 'pill', 'pill', 'arch'] as const

export default function Engineers() {
  usePageColor(pageColors.violet)
  useSeo({
    title: 'Engineers',
    description:
      'Meet Legacy Music Group’s studio team: Matthew Medlock, Ray Dallas, Wayne, and Terry. Explore roles and ask about session availability.',
    path: '/engineers',
  })

  return (
    <div className="pt-20">
      <JsonLd
        id="engineers-breadcrumb"
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Engineers', path: '/engineers' },
        ])}
      />

      <PageOpener
        eyebrow="The team"
        title="Meet the Engineers"
        voice="You book a person, not a desk."
        body="Read each role, then ask who is free for the work you have in mind. Ray Dallas runs tracking, editing and mixes; Matthew runs the studio."
        image={studioImages.teamRay}
        shape="pill"
        object={studioImages.cutMic}
        objectClass="w-[46%] -right-[8%] -bottom-[4%]"
        secondary={{ to: '/contact', label: 'Ask who is available' }}
      />

      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(6rem,12vw,10rem)]">
        <div className="mx-auto max-w-[1400px]">
          <ul className="grid grid-cols-1 gap-x-10 gap-y-14 sm:grid-cols-2 lg:gap-x-16">
            {engineers.map((eng, i) => {
              const photo = eng.id === 'matthew' ? studioImages.ownerRooftop : describeImage(eng.image, `${eng.name} at Legacy Music Group`)
              return (
                <li key={eng.id} className={`reveal ${i % 2 === 1 ? 'sm:mt-20' : ''}`}>
                  <Link to={`/engineers/${eng.id}`} className="group block">
                    <Frame
                      image={photo}
                      shape={shapes[i % shapes.length]}
                      className="aspect-[4/5] w-full"
                      imgClassName={`transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] ${eng.id === 'matthew' ? 'object-[50%_20%]' : ''}`}
                      sizes="(min-width: 640px) 45vw, 90vw"
                    />
                    <div className="mt-6 flex items-baseline justify-between gap-6">
                      <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.02] tracking-[-0.02em] text-[#F5F0E8] transition-colors duration-300 group-hover:text-[#F2B11F]">
                        {eng.name}
                      </h2>
                      <span className="link-live shrink-0 font-body text-[0.95rem] font-medium text-[#F5F0E8]">Profile</span>
                    </div>
                    <p className="eyebrow mt-2 text-[#F2B11F]">{eng.specialty}</p>
                    <p className="mt-3 max-w-[34rem] font-body text-[1rem] leading-[1.65] text-[rgba(245,240,232,0.72)] line-clamp-2">
                      {eng.bio}
                    </p>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </div>
  )
}
