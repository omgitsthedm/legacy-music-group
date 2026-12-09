import { Link } from 'react-router-dom'
import Frame from '../components/Frame'
import FaqList from '../components/FaqList'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { buildBreadcrumbSchema, buildFaqSchema } from '../lib/schemas'
import { contact, faqs } from '../lib/data'
import { studioImages } from '../lib/studio-images'

export default function FAQ() {
  usePageColor(pageColors.ink2)
  useSeo({ title: 'Studio FAQ', description: 'Current contact, booking, and location information for Legacy Music Group.', path: '/faq' })

  const categories = Array.from(new Set(faqs.map((f) => f.category)))

  return (
    <div className="pt-20">
      <JsonLd id="faq-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'FAQ', path: '/faq' }])} />
      <JsonLd id="faq-page" data={buildFaqSchema(faqs)} />
      <section className="overflow-x-clip px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(3rem,7vw,6rem)] pt-[clamp(3rem,7vw,6rem)]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-20 gap-y-12 lg:grid-cols-[5fr_7fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow text-[#F2B11F]">Answers</p>
            <h1 className="mt-4 font-display text-[clamp(3rem,7.4vw,7rem)] font-extrabold leading-[0.9] text-[#F5F0E8]">Studio FAQ</h1>
            <p className="font-voice mt-6 max-w-[26rem] text-[clamp(1.4rem,2.3vw,1.95rem)] leading-[1.22] text-[rgba(245,240,232,0.92)]">Ask before you book. Then book.</p>
            <p className="mt-5 max-w-[30rem] font-body text-[1.05rem] leading-[1.7] text-[rgba(245,240,232,0.72)]">Rates, files, arrival and booking, answered the way the studio answers them on the phone. For your own project, call or email.</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link to="/book" className="btn-gold btn-press font-body" data-legacy-event="booking_start">Book a session</Link>
              <a href={`mailto:${contact.email}`} className="link-live font-body text-[1rem] font-medium text-[#F5F0E8]">Email the studio</a>
            </div>
            <div className="relative mt-12 hidden w-[72%] lg:block">
              <Frame image={studioImages.vocalMic} shape="round" ring className="aspect-square w-full" imgClassName="object-[50%_35%]" sizes="30vw" />
              <img src={studioImages.cutMic.src} alt="" width={studioImages.cutMic.width} height={studioImages.cutMic.height} loading="lazy" decoding="async" className="lifted pointer-events-none absolute -bottom-[8%] -right-[18%] w-[52%]" />
            </div>
          </div>
          <div>
            {categories.map((category, i) => (
              <div key={category} className={`reveal ${i === 0 ? '' : 'mt-14'}`}>
                <p className="eyebrow mb-4 text-[#F2B11F]">{category}</p>
                <FaqList faqs={faqs.filter((f) => f.category === category)} headingLevel="h2" />
              </div>
            ))}
          </div>
        </div>
      </section>
      <CloseCall
        eyebrow="Still a question?"
        title={
          <>
            Call the room.
            <br />
            Someone answers.
          </>
        }
        voice={`${contact.phone}, or book and ask on the day.`}
        image={studioImages.controlRoomDoor}
        shape="arch"
        object={null}
        secondary={{ to: '/contact', label: 'Send a message instead' }}
      />
    </div>
  )
}
