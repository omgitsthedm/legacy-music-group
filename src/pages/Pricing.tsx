import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { BookingContext } from '../lib/booking-context'
import ScrollReveal from '../components/ScrollReveal'
import FaqList from '../components/FaqList'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pricingTiers, alaCarteServices } from '../lib/data'
import { buildBreadcrumbSchema, buildFaqSchema } from '../lib/schemas'
import PageOpener from '../components/PageOpener'
import { studioImages } from '../lib/studio-images'
import { pageColors, usePageColor } from '../lib/page-theme'

const pricingFaqs = [
  {
    "question": "What is the recording rate?",
    "answer": "Recording + Mixing is $100 an hour. The two-hour minimum is $200 before extras."
  },
  {
    "question": "What’s the difference between the recording and freelance rates?",
    "answer": "For Recording + Mixing, budget $200 for the first two hours. The $55 Room A and $45 Room B hourly rates are for freelance engineers. Email the studio to confirm room access and staffing."
  },
  {
    "question": "Can I book mixing or mastering on its own?",
    "answer": "Yes. The standalone menu lists mixing from $150 and mastering at $30. Packages may include both; compare the items in each option."
  },
  {
    "question": "Are block discounts available?",
    "answer": "The published menu lists discounts starting at five-hour blocks. Ask for the current quote for your dates and project."
  },
  {
    "question": "What will my full project cost?",
    "answer": "Ask for a quote that covers recording time, edits, mixes, masters, any visual work, and applicable charges. A starting rate is not the total for every project."
  },
  {
    "question": "What if I need to change my booking?",
    "answer": "Review Legacy’s current booking terms and confirm the payment, notice period, and any fee with the studio before you pay."
  }
]

export default function Pricing() {
  const { openBooking } = useContext(BookingContext)
  usePageColor(pageColors.linen)

  useSeo({
    title: 'Dallas Recording, Mixing & Mastering Rates',
    description:
      'Recording + Mixing in Deep Ellum costs $100 an hour with a two-hour minimum. Standalone mixing starts at $150 and mastering costs $30. Compare session packages.',
    path: '/pricing',
  })

  return (
    <div className="pt-20">
      <JsonLd
        id="pricing-breadcrumb"
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Pricing', path: '/pricing' },
        ])}
      />
      <JsonLd id="pricing-faq" data={buildFaqSchema(pricingFaqs)} />

      <PageOpener
        title="Pricing"
        voice="Hourly recording and mixing, project packages and individual services."
        body="Recording + Mixing is $100 an hour with a two-hour minimum. Standalone mixing starts at $150, mastering is listed at $30, and the packages below bundle time, mixes, masters and artwork."
        headlineProps={{ 'data-speakable': true }}
        image={studioImages.detailFaders}
        shape="pill"
        focus="object-[50%_60%]"
        secondary={{ to: '/policies', label: 'Booking terms' }}
      />

      {/* The four published options, set as one rate sheet */}
      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(5rem,11vw,9rem)]">
        <div className="mx-auto max-w-[1400px]">
          <ul className="border-t border-[rgba(52,43,36,0.16)]">
            {pricingTiers.map((tier) => (
              <li key={tier.name} className="reveal grid grid-cols-1 gap-x-10 gap-y-5 border-b border-[rgba(52,43,36,0.16)] py-9 lg:grid-cols-[minmax(0,4fr)_minmax(0,3fr)_minmax(0,4fr)_auto] lg:items-start lg:py-11">
                <div>
                  {tier.highlighted && <p className="eyebrow mb-3 text-[#85452f]">Music + photos</p>}
                  <h2 className="font-display text-[clamp(1.9rem,3.2vw,2.9rem)] font-bold leading-[1] tracking-[-0.02em] text-[#342b24]">{tier.name}</h2>
                  <p className="font-voice mt-3 text-[clamp(1.15rem,1.6vw,1.4rem)] leading-[1.3] text-[rgba(52,43,36,0.85)]">{tier.tagline}</p>
                </div>
                <div>
                  <p className="font-display text-[clamp(3rem,5vw,4.75rem)] font-extrabold leading-none text-[#85452f]">{tier.price}</p>
                  <p className="mt-2 font-body text-[0.9rem] leading-[1.5] text-[#655442]">{tier.unit}</p>
                </div>
                <ul className="space-y-2.5">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <Check size={15} className="mt-[0.3rem] shrink-0 text-[#85452f]" aria-hidden="true" />
                      <span className="font-body text-[0.98rem] leading-[1.5] text-[#342b24]">{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={openBooking}
                  className={`btn-press self-start rounded-full px-7 py-3.5 font-body text-[0.95rem] font-semibold transition-colors duration-300 ${
                    tier.highlighted
                      ? 'bg-[#c99b58] text-[#0b0a08] hover:bg-[#ddb879]'
                      : 'border border-[rgba(52,43,36,0.3)] text-[#342b24] hover:border-[#c99b58] hover:text-[#85452f]'
                  }`}
                >
                  Inquire about this package
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* À la carte services */}
      <section className="bg-[#e8dcc5] px-[clamp(1.25rem,5vw,4rem)] py-[clamp(5rem,11vw,9rem)]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-[4fr_8fr]">
          <ScrollReveal>
            <h2
              data-speakable
              className="font-display text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02] tracking-[-0.02em] text-[#342b24]"
            >
              À La Carte
            </h2>
            <p className="mt-5 max-w-[26rem] font-body text-[1rem] leading-[1.7] text-[#655442]">
              Recording + Mixing is $100 an hour with a two-hour minimum. The lower Room A and Room B rates below are for freelance engineers.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={60}>
            <ul className="border-t border-[rgba(52,43,36,0.14)]">
              {alaCarteServices.map((s) => (
                <li
                  key={s.name}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-1.5 border-b border-[rgba(52,43,36,0.14)] py-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_minmax(7rem,auto)]"
                >
                  <h3 className="font-display text-[clamp(1.25rem,2vw,1.6rem)] leading-[1.15] text-[#342b24]">
                    {s.name}
                  </h3>
                  <p className="col-span-2 row-start-2 font-body text-[0.95rem] leading-[1.6] text-[#655442] md:col-span-1 md:row-start-auto">
                    {s.description}
                  </p>
                  <p className="col-start-2 row-start-1 whitespace-nowrap text-right font-body text-[1rem] font-medium tabular-nums text-[#342b24] md:col-start-auto md:row-start-auto">
                    {s.price}
                  </p>
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-[clamp(1.25rem,5vw,4rem)] py-[clamp(5rem,11vw,9rem)]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-[4fr_8fr]">
          <ScrollReveal>
            <h2
              data-speakable
              className="font-display text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02] tracking-[-0.02em] text-[#342b24]"
            >
              Pricing Questions
            </h2>
            <Link
              to="/policies"
              className="link-underline mt-7 inline-flex items-center pb-1 font-body text-[1rem] font-medium text-[#342b24]"
            >
              See full booking policies
            </Link>
          </ScrollReveal>
          <ScrollReveal delay={60}>
            <FaqList faqs={pricingFaqs} />
          </ScrollReveal>
        </div>
      </section>
    </div>
  )
}
