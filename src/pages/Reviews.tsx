import { Star, ArrowUpRight } from 'lucide-react'
import PageOpener from '../components/PageOpener'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { reviews } from '../lib/data'
import { studioImages } from '../lib/studio-images'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { CURRENT_LEGACY_SITE } from '../lib/handoff'

export default function Reviews() {
  usePageColor(pageColors.plum)
  useSeo({ title: 'Selected Studio Feedback', description: 'Selected feedback currently published by Legacy Music Group.', path: '/reviews' })
  return (
    <div className="pt-20">
      <JsonLd id="reviews-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Selected Studio Feedback', path: '/reviews' }])} />
      <PageOpener
        eyebrow="Studio feedback"
        title="Selected feedback."
        voice="What people said after the session, in their words."
        body="Read selected feedback published on Legacy’s website. For your own session, ask about the engineer, room, and work you need."
        image={studioImages.portraitsWall}
        shape="arch"
        focus="object-[50%_40%]"
        object={studioImages.cutPlaque}
        objectClass="w-[36%] -right-[4%] -bottom-[5%]"
        cta={null}
        secondary={{ to: '/engineers', label: 'Meet the engineers' }}
      >
        <a href={CURRENT_LEGACY_SITE} className="link-live mt-6 inline-flex items-center gap-1.5 font-body text-[0.95rem] font-medium text-[rgba(245,240,232,0.8)]">
          Visit Legacy&apos;s current site <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </PageOpener>

      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(2rem,4vw,3rem)]">
        <div className="mx-auto max-w-[1400px]">
          <ul className="border-t border-[rgba(245,240,232,0.14)]">
            {reviews.map((review, i) => (
              <li key={review.author} className="reveal grid grid-cols-1 gap-x-16 gap-y-5 border-b border-[rgba(245,240,232,0.14)] py-10 lg:grid-cols-[3fr_9fr]">
                <div className="flex items-center gap-4 lg:flex-col lg:items-start lg:gap-3">
                  <span className="font-voice text-[1.1rem] text-[#F2B11F]">{String(i + 1).padStart(2, '0')}</span>
                  <div className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`} role="img">
                    {[1, 2, 3, 4, 5].map((star) => <Star key={star} size={13} fill={star <= review.rating ? '#F2B11F' : 'transparent'} className="text-[#F2B11F]" aria-hidden="true" />)}
                  </div>
                </div>
                <blockquote>
                  <p className="font-voice max-w-[30ch] text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.15] text-[#F5F0E8]">&ldquo;{review.body}&rdquo;</p>
                  <footer className="mt-5 font-body text-[0.9rem] text-[rgba(245,240,232,0.66)]"><span className="font-medium text-[#F5F0E8]">{review.author}</span> · published on Legacy&apos;s site</footer>
                </blockquote>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CloseCall
        eyebrow="Your turn"
        title={
          <>
            The next one
            <br />
            could be yours.
          </>
        }
        voice="Book the hours; the room and the engineer come with them."
        image={studioImages.loungeViolet}
        shape="pill"
        object={studioImages.cutMic}
        secondary={{ to: '/pricing', label: 'See every rate' }}
      />
    </div>
  )
}
