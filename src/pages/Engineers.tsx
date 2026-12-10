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
      'Ray Dallas, Wayne and Terry handle tracking, production and the recording systems at Legacy Music Group in Dallas.',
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
        voice="Tracking, production and technical staff."
        body="Ray Dallas leads tracking and mixing. Wayne works in production and editing. Terry maintains the studio’s recording systems."
        image={studioImages.teamRay}
        shape="pill"
        secondary={{ to: '/contact', label: 'Ask who is available' }}
      />

      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(6rem,12vw,10rem)]">
        <div className="mx-auto max-w-[1400px]">
          <ul className="grid grid-cols-1 gap-x-10 gap-y-14 sm:grid-cols-2 lg:gap-x-16">
            {engineers.filter(e => e.id !== 'matthew').map((eng, i) => {
              const photo = describeImage(eng.image, `${eng.name} at Legacy Music Group`)
              return (
                <li key={eng.id} className={`reveal ${i % 2 === 1 ? 'sm:mt-20' : ''}`}>
                  <Link to={`/engineers/${eng.id}`} className="group block">
                    <Frame
                      image={photo}
                      shape={shapes[i % shapes.length]}
                      className="aspect-[4/5] w-full"
                      imgClassName={`studio-image-hover group-hover:scale-[1.04]`}
                      sizes="(min-width: 640px) 45vw, 90vw"
                    />
                    <div className="mt-6 flex items-baseline justify-between gap-6">
                      <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.02] tracking-[-0.02em] text-[#f1eadf] transition-colors duration-300 group-hover:text-[#c99b58]">
                        {eng.name}
                      </h2>
                      <span className="link-live shrink-0 font-body text-[0.95rem] font-medium text-[#f1eadf]">Profile</span>
                    </div>
                    <p className="eyebrow mt-2 text-[#c99b58]">{eng.specialty}</p>
                    <p className="mt-3 max-w-[34rem] font-body text-[1rem] leading-[1.65] text-[rgba(241,234,223,0.72)] line-clamp-2">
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
