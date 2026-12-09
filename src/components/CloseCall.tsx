import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Frame from './Frame'
import { studioImages, type StudioImage } from '../lib/studio-images'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'

type Shape = 'arch' | 'pill' | 'round' | 'soft'

/**
 * The closing beat of an inner page: a room photograph in a lit frame with a
 * lifted object over its edge, the studio's line, and the booking call.
 */
export default function CloseCall({
  eyebrow = 'Book the room',
  title = (
    <>
      Your session
      <br />
      starts with a date.
    </>
  ),
  voice = 'Pick a room, pick a time, bring the song.',
  image = studioImages.isoBoothMic,
  shape = 'pill',
  focus = '',
  object = studioImages.cutMic,
  objectClass = 'w-[40%] -right-[4%] -bottom-[6%]',
  cta = 'Book a session',
  ctaHref = BOOKING_HANDOFF_URL,
  secondary,
}: {
  eyebrow?: string
  title?: ReactNode
  voice?: string
  image?: StudioImage
  shape?: Shape
  focus?: string
  object?: StudioImage | null
  objectClass?: string
  cta?: string
  ctaHref?: string
  secondary?: { to: string; label: string }
}) {
  return (
    <section className="overflow-x-clip px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(5rem,10vw,9rem)] pt-[clamp(3rem,7vw,6rem)]">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-x-16 gap-y-12 border-t border-[rgba(245,240,232,0.14)] pt-[clamp(3rem,6vw,5rem)] lg:grid-cols-[6fr_6fr]">
        <div className="reveal">
          <p className="eyebrow text-[#F2B11F]">{eyebrow}</p>
          <h2 className="mt-4 font-display text-[clamp(2.5rem,5.6vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-[#F5F0E8]">
            {title}
          </h2>
          <p className="font-voice mt-5 max-w-[28rem] text-[clamp(1.35rem,2vw,1.75rem)] leading-[1.25] text-[rgba(245,240,232,0.86)]">{voice}</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link to={ctaHref} className="btn-gold" data-legacy-event="booking_start">
              {cta}
            </Link>
            {secondary && (
              <Link to={secondary.to} className="link-live">
                {secondary.label}
              </Link>
            )}
          </div>
        </div>
        <div className="reveal relative lg:justify-self-end lg:w-[88%]">
          <Frame image={image} shape={shape} ring className="aspect-[5/4] w-full sm:aspect-[16/10] lg:aspect-[5/4]" imgClassName={focus} sizes="(min-width: 1024px) 40vw, 92vw" />
          {object && (
            <img
              src={object.src}
              alt=""
              width={object.width}
              height={object.height}
              loading="lazy"
              decoding="async"
              className={`lifted pointer-events-none absolute h-auto ${objectClass}`}
            />
          )}
        </div>
      </div>
    </section>
  )
}
