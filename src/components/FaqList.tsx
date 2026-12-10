import { Minus, Plus } from 'lucide-react'

export interface FaqEntry {
  question: string
  answer: string
}

/**
 * Questions set as ruled rows. Each row is a native <details>, so it opens
 * with the keyboard and without JavaScript.
 */
export default function FaqList({
  faqs,
  headingLevel = 'h3',
}: {
  faqs: FaqEntry[]
  headingLevel?: 'h2' | 'h3'
}) {
  const Heading = headingLevel

  return (
    <div className="border-t border-[rgba(241,234,223,0.14)]">
      {faqs.map((faq) => (
        <details key={faq.question} className="group border-b border-[rgba(241,234,223,0.14)]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
            <Heading className="font-display text-[clamp(1.2rem,1.9vw,1.5rem)] leading-[1.2] text-[#f1eadf] transition-colors duration-300 group-hover:text-[#c99b58]">
              {faq.question}
            </Heading>
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[rgba(241,234,223,0.24)] text-[#f1eadf] transition-colors duration-300 group-open:border-[#c99b58] group-open:bg-[#c99b58] group-open:text-[#0b0a08]"
            >
              <Plus size={14} className="block group-open:hidden" />
              <Minus size={14} className="hidden group-open:block" />
            </span>
          </summary>
          <p className="max-w-[44rem] pb-6 font-body text-[1rem] leading-[1.7] text-[#b8aea0]">
            {faq.answer}
          </p>
        </details>
      ))}
    </div>
  )
}
