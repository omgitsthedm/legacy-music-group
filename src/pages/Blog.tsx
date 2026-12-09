import { Link } from 'react-router-dom'
import Frame from '../components/Frame'
import PageOpener from '../components/PageOpener'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { blogPosts } from '../lib/data'
import { buildBreadcrumbSchema, buildItemListSchema } from '../lib/schemas'
import { describeImage, studioImages } from '../lib/studio-images'

const shapes = ['round', 'pill', 'arch', 'soft'] as const

export default function Blog() {
  usePageColor(pageColors.ink2)
  useSeo({
    title: 'Journal — Recording, Mixing, and the Dallas Music Scene',
    description:
      'Practical writing about recording in Dallas, mixing & mastering, artist development, and the Deep Ellum studio scene from the Legacy Music Group team.',
    path: '/blog',
  })

  const sorted = [...blogPosts].sort((a, b) => b.datePublished.localeCompare(a.datePublished))
  const [lead, ...rest] = sorted
  const leadPhoto = describeImage(lead.image, 'Inside Legacy Music Group in Deep Ellum, Dallas.')

  return (
    <div className="pt-20">
      <JsonLd
        id="blog-breadcrumb"
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Journal', path: '/blog' },
        ])}
      />
      <JsonLd
        id="blog-list"
        data={buildItemListSchema(
          'Legacy Music Group Journal',
          sorted.map((p) => ({ name: p.title, url: `/blog/${p.slug}` })),
        )}
      />

      <PageOpener
        eyebrow="Journal"
        title="Notes from the room."
        voice="What to bring, what to ask, and what the quote actually covers."
        body="Short, practical writing from the Legacy team for your next session."
        image={studioImages.controlRoomNight}
        shape="soft"
        object={studioImages.cutOutboard}
        objectClass="w-[58%] -left-[8%] -bottom-[6%]"
        cta={null}
        headlineProps={{ 'data-speakable': true }}
      />

      {/* The latest note, full width */}
      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(3rem,6vw,5rem)]">
        <div className="mx-auto max-w-[1400px]">
          <Link to={`/blog/${lead.slug}`} className="group reveal grid grid-cols-1 items-center gap-x-16 gap-y-8 lg:grid-cols-[5fr_7fr]">
            <Frame image={leadPhoto} shape="pill" ring className="aspect-[5/4] w-full lg:aspect-[4/3]" sizes="(min-width: 1024px) 40vw, 92vw" imgClassName="transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" />
            <div className="lg:pr-12">
              <p className="eyebrow text-[#F2B11F]">
                Latest · {lead.category} · {lead.readMins} min read
              </p>
              <h2 className="mt-4 font-display text-[clamp(2.25rem,4.6vw,4.25rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-[#F5F0E8] transition-colors duration-300 group-hover:text-[#F2B11F]">
                {lead.title}
              </h2>
              <p className="mt-5 max-w-[36rem] font-body text-[1.05rem] leading-[1.7] text-[rgba(245,240,232,0.72)]">{lead.excerpt}</p>
              <span className="link-live mt-7 inline-flex font-body text-[1rem] font-medium text-[#F5F0E8]">Read the note</span>
            </div>
          </Link>
        </div>
      </section>

      {/* Everything else, as ruled rows */}
      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(2rem,4vw,3rem)]">
        <div className="mx-auto max-w-[1400px]">
          <ol className="border-t border-[rgba(245,240,232,0.14)]">
            {rest.map((post, i) => {
              const photo = describeImage(post.image, 'Inside Legacy Music Group in Deep Ellum, Dallas.')
              return (
                <li key={post.slug} className="reveal border-b border-[rgba(245,240,232,0.14)]">
                  <Link to={`/blog/${post.slug}`} className="group grid grid-cols-[5rem_1fr] items-center gap-x-6 py-7 sm:grid-cols-[7rem_1fr_auto] sm:gap-x-10 lg:grid-cols-[9rem_minmax(0,7fr)_minmax(0,4fr)_auto]">
                    <Frame image={photo} shape={shapes[i % shapes.length]} className="aspect-square w-full" sizes="9rem" imgClassName="transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]" />
                    <div className="min-w-0">
                      <p className="eyebrow text-[#F2B11F]">
                        {post.category} · {post.readMins} min
                      </p>
                      <h2 className="mt-2 font-display text-[clamp(1.5rem,2.4vw,2.1rem)] font-bold leading-[1.08] tracking-[-0.02em] text-[#F5F0E8] transition-colors duration-300 group-hover:text-[#F2B11F]">
                        {post.title}
                      </h2>
                    </div>
                    <p className="col-span-2 mt-3 font-body text-[0.95rem] leading-[1.6] text-[rgba(245,240,232,0.66)] sm:col-span-1 sm:col-start-2 lg:col-start-3 lg:mt-0">{post.excerpt}</p>
                    <span className="link-live hidden font-body text-[0.95rem] font-medium text-[#F5F0E8] sm:col-start-3 sm:inline-flex lg:col-start-4">Read</span>
                  </Link>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      <CloseCall
        eyebrow="Enough reading"
        title={
          <>
            Bring the song.
            <br />
            We have the room.
          </>
        }
        voice="Two rooms, one booth, an engineer who has heard it all."
        image={studioImages.portraitsWall}
        shape="arch"
        focus="object-[50%_40%]"
        object={studioImages.cutPiano}
        objectClass="w-[56%] -left-[6%] -bottom-[5%]"
        secondary={{ to: '/pricing', label: 'See every rate' }}
      />
    </div>
  )
}
