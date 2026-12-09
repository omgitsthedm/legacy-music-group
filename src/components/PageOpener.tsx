import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import Frame from './Frame'
import type { StudioImage } from '../lib/studio-images'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'

type Shape = 'arch' | 'pill' | 'round' | 'soft'

/**
 * The opening screen of every inner page: eyebrow, headline, the studio's
 * spoken line, a short paragraph and the call to action, beside a room
 * photograph in one of the lit frames, with a lifted object over its edge.
 */
export default function PageOpener({
  eyebrow,
  title,
  voice,
  body,
  image,
  shape = 'arch',
  focus = '',
  object,
  objectClass = 'w-[42%] -left-[6%] -bottom-[5%]',
  back,
  cta = 'Book a session',
  ctaHref = BOOKING_HANDOFF_URL,
  secondary,
  headlineProps,
  children,
}: {
  eyebrow: string
  title: ReactNode
  voice?: string
  body?: ReactNode
  image?: StudioImage
  shape?: Shape
  focus?: string
  object?: StudioImage
  objectClass?: string
  back?: { to: string; label: string }
  cta?: string | null
  ctaHref?: string
  secondary?: { to: string; label: string }
  headlineProps?: Record<string, unknown>
  children?: ReactNode
}) {
  return (
    <section className="overflow-x-clip px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(3.5rem,7vw,6rem)] pt-[clamp(3rem,7vw,6rem)]">
      <div className={`mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-x-16 gap-y-12 ${image ? 'lg:grid-cols-[7fr_5fr]' : ''}`}>
        <div>
          {back && (
            <Link to={back.to} className="mb-7 inline-flex items-center gap-1.5 font-body text-[0.9rem] text-[rgba(245,240,232,0.7)] transition-colors duration-300 hover:text-[#F5F0E8]">
              <ChevronLeft size={16} aria-hidden="true" /> {back.label}
            </Link>
          )}
          <p className="eyebrow text-[#F2B11F]">{eyebrow}</p>
          <h1 {...headlineProps} className="mt-4 max-w-[14ch] font-display text-[clamp(3rem,7.4vw,7rem)] font-extrabold leading-[0.9] text-[#F5F0E8]">
            {title}
          </h1>
          {voice && (
            <p className="font-voice mt-6 max-w-[32rem] text-[clamp(1.4rem,2.3vw,1.95rem)] leading-[1.22] text-[rgba(245,240,232,0.92)]">{voice}</p>
          )}
          {body && <div className="mt-5 max-w-[34rem] font-body text-[1.05rem] leading-[1.7] text-[rgba(245,240,232,0.72)]">{body}</div>}
          {(cta || secondary) && (
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              {cta && <a href={ctaHref} className="btn-gold btn-press font-body">{cta}</a>}
              {secondary && <Link to={secondary.to} className="link-live font-body text-[1rem] font-medium text-[#F5F0E8]">{secondary.label}</Link>}
            </div>
          )}
          {children}
        </div>
        {image && (
          <div className="relative mx-auto w-full max-w-[560px] lg:max-w-none">
            <Frame image={image} shape={shape} ring priority className={`aspect-[4/5] w-full ${shape === 'pill' ? 'sm:aspect-[5/4] lg:aspect-[4/5]' : ''}`} imgClassName={focus} sizes="(min-width: 1024px) 40vw, 90vw" />
            {object && (
              <img
                src={object.src}
                alt={object.alt}
                width={object.width}
                height={object.height}
                loading="eager"
                decoding="async"
                className={`lifted pointer-events-none absolute z-10 ${objectClass}`}
              />
            )}
          </div>
        )}
      </div>
    </section>
  )
}
