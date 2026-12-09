import { CalendarClock } from 'lucide-react'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'

/**
 * Direct entry to Legacy's native booking flow.
 * A solid band under the home photograph: one line of information, one action.
 */
export default function Quickbook() {
  return (
    <section
      aria-labelledby="quickbook-title"
      className="relative z-20 border-y border-[rgba(245,240,232,0.1)] bg-[#15111C] px-[clamp(1.25rem,5vw,4rem)]"
    >
      <div className="mx-auto flex max-w-[1400px] flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:gap-10 sm:py-8">
        <div className="flex items-start gap-4">
          <CalendarClock size={22} className="mt-1 shrink-0 text-[#F2B11F]" aria-hidden="true" />
          <div>
            <p className="font-body text-[0.72rem] font-medium uppercase tracking-[2px] text-[#F2B11F]">
              Studio booking
            </p>
            <h2
              id="quickbook-title"
              className="mt-1 font-display text-[clamp(1.35rem,2.4vw,1.75rem)] leading-[1.15] text-[#F5F0E8]"
            >
              Check live studio availability.
            </h2>
            <p className="mt-1.5 font-body text-[0.95rem] text-[#A9A3B8]">
              Choose a service and see current Dallas openings.
            </p>
          </div>
        </div>
        <a
          href={BOOKING_HANDOFF_URL}
          data-legacy-event="booking_start"
          className="btn-press inline-flex shrink-0 items-center justify-center self-start rounded-full border border-[rgba(245,240,232,0.3)] px-7 py-3 font-body text-[0.95rem] font-medium text-[#F5F0E8] transition-colors duration-300 hover:border-[#F2B11F] hover:bg-[#F2B11F] hover:text-[#0C0A12] sm:self-center"
        >
          See open times
        </a>
      </div>
    </section>
  )
}
