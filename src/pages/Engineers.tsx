import { Link } from 'react-router-dom'
import JsonLd from '../components/JsonLd'
import PageOpener from '../components/PageOpener'
import { useSeo } from '../lib/seo'
import { engineers } from '../lib/data'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { studioImages } from '../lib/studio-images'
import { pageColors, usePageColor } from '../lib/page-theme'

export default function Engineers() {
  usePageColor(pageColors.sage)
  useSeo({
    title: 'Dallas Recording & Mixing Engineers',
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
        title="Meet the Engineers"
        body="Ray Dallas leads tracking and mixing. Wayne works in production and editing. Terry maintains the studio’s recording systems."
        image={studioImages.controlRoomConsole}
        shape="pill"
        secondary={{ to: '/contact', label: 'Ask who is available' }}
      />

      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(6rem,12vw,10rem)]">
        <div className="mx-auto max-w-[1400px]">
          <ul className="mx-auto max-w-[900px] border-y border-[#a89b82] divide-y divide-[#a89b82]">
            {engineers.filter(e => e.id !== 'matthew').map((eng) => {
              return (
                <li key={eng.id} className="reveal">
                  <Link to={`/engineers/${eng.id}`} className="group block py-7 sm:py-9">
                    <div className="flex items-baseline justify-between gap-6">
                      <h2 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.02] tracking-[-0.02em] text-[#342b24] transition-colors duration-300 group-hover:text-[#85452f]">
                        {eng.name}
                      </h2>
                      <span className="link-live shrink-0 font-body text-[0.95rem] font-medium text-[#342b24]">Profile</span>
                    </div>
                    <p className="eyebrow mt-2 text-[#85452f]">{eng.specialty}</p>
                    <p className="mt-3 max-w-[34rem] font-body text-[1rem] leading-[1.65] text-[rgba(52,43,36,0.72)] line-clamp-2">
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
