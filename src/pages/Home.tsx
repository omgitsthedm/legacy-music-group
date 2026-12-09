import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import JsonLd from '../components/JsonLd'
import Frame from '../components/Frame'
import { useSeo } from '../lib/seo'
import { localBusinessSchema, organizationSchema, websiteSchema } from '../lib/schemas'
import { contact, engineers, reviews } from '../lib/data'
import { studioImages, type StudioImage } from '../lib/studio-images'
import { onMotionChange, pausedByVisitor, reducedMotion } from '../lib/motion'
import { pageColors, setPageColor, useSectionColor } from '../lib/page-theme'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'

gsap.registerPlugin(ScrollTrigger)

/** The pinned walk only runs when motion is welcome and the screen is tall enough to hold a room. */
const WALK_QUERY = '(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 620px) and (pointer: fine)'

interface Chapter {
  id: string
  color: string
  eyebrow: string
  title: string
  voice: string
  body: string
  image: StudioImage
  focus?: string
  object?: StudioImage
  objectClass?: string
  link: { to: string; label: string }
}

// In the order you meet them walking in from Main Street.
const chapters: Chapter[] = [
  {
    id: 'door',
    color: pageColors.ink2,
    eyebrow: '01 · Main Street',
    title: 'Walk in off Main Street.',
    voice: 'The door under the sign, Suite A.',
    body: `${contact.addressLine1}, ${contact.addressLine2}. Meters and paid lots are close by; leave time to park and reach Suite A, and ask the team about loading gear.`,
    image: studioImages.frontDoor,
    focus: 'object-[50%_40%]',
    link: { to: '/contact', label: 'Directions and hours' },
  },
  {
    id: 'control-a',
    color: pageColors.violetDeep,
    eyebrow: '02 · Control Room A',
    title: 'The room where it gets mixed.',
    voice: 'Avid C24. Pro Tools. Avalon and Apollo in the rack.',
    body: 'Head engineer Ray Dallas tracks, edits and mixes here. His published credits include Mac Miller, B.o.B, Dorrough and Young Jeezy.',
    image: studioImages.controlRoomConsole,
    object: studioImages.cutOutboard,
    objectClass: 'w-[46%] -left-[4%] -bottom-[6%]',
    link: { to: '/gear', label: 'See the gear list' },
  },
  {
    id: 'booth',
    color: pageColors.red,
    eyebrow: '03 · ISO booth',
    title: 'The booth, lit red.',
    voice: 'Doubles, ad-libs, the breath between lines.',
    body: 'A Neumann U 87 through the Avalon 737. Recording is listed at $75 an hour with a two-hour minimum.',
    image: studioImages.isoBoothMic,
    object: studioImages.cutMic,
    objectClass: 'w-[44%] -right-[6%] -bottom-[4%]',
    link: { to: '/services/rap-recording', label: 'Record vocals here' },
  },
  {
    id: 'b-room',
    color: pageColors.violet,
    eyebrow: '04 · B Room',
    title: 'The writing room.',
    voice: 'Stone wall, piano, guitar, and monitors that tell the truth.',
    body: 'Production and writing sessions run in the B Room: a desk, a piano, an acoustic guitar and the wall lit violet.',
    image: studioImages.bRoomKeys,
    focus: 'object-[62%_50%]',
    object: studioImages.cutPiano,
    objectClass: 'w-[48%] -left-[6%] -bottom-[5%]',
    link: { to: '/studio', label: 'Tour every room' },
  },
  {
    id: 'lounge',
    color: pageColors.plum,
    eyebrow: '05 · The lounge',
    title: 'The wall says who worked here.',
    voice: 'Leather couches, a platinum record, and the Swimming plaque.',
    body: 'Between takes the lounge is yours: couches, the portraits in the hallway and the records that came out of these rooms.',
    image: studioImages.plaques,
    object: studioImages.cutPlaque,
    objectClass: 'w-[30%] -right-[3%] -bottom-[6%]',
    link: { to: '/reviews', label: 'What artists say' },
  },
]

const rateCard = [
  { title: 'Recording', price: '$75 an hour', body: 'Two-hour minimum. Plan the time your project needs; discounts start at five-hour blocks.' },
  { title: 'Mixing & Mastering', price: 'From $150', body: 'Mixing starts at $150. Mastering is listed separately at $30. Ask about files, revisions and delivery.' },
  { title: 'Custom Production', price: '$500', body: 'One-on-one with a Legacy producer. Discuss the scope before you book.' },
]

const credits = ['Mac Miller', 'B.o.B', 'Dorrough', 'Young Jeezy']

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={13} aria-hidden="true" fill={n <= rating ? '#F2B11F' : 'transparent'} className="text-[#F2B11F]" />
      ))}
    </div>
  )
}

/** A gold waveform that draws itself as the walk advances. */
function Thread({ className = '' }: { className?: string }) {
  const bursts = [14, 30, 46, 62, 78]
  let d = 'M 12 0'
  let y = 0
  for (const b of bursts) {
    d += ` L 12 ${b - 6}`
    d += ` L 4 ${b - 3} L 20 ${b} L 7 ${b + 3} L 12 ${b + 6}`
    y = b + 6
  }
  d += ` L 12 100`
  void y
  return (
    <svg className={`thread ${className}`} viewBox="0 0 24 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} pathLength={1} />
    </svg>
  )
}

export default function Home() {
  const heroRef = useRef<HTMLElement>(null)
  const walkRef = useRef<HTMLDivElement>(null)
  const threadRef = useRef<HTMLDivElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)
  const madeRef = useRef<HTMLElement>(null)
  const ratesRef = useRef<HTMLElement>(null)
  const peopleRef = useRef<HTMLElement>(null)
  const voicesRef = useRef<HTMLElement>(null)
  const finalRef = useRef<HTMLElement>(null)

  useSeo({
    title: 'Recording Studio in Deep Ellum, Dallas',
    description: 'Legacy records vocals, bands, voiceovers, and podcasts on Main Street in Deep Ellum. Call, email, or book a studio session online.',
    path: '/',
  })

  useSectionColor(heroRef, pageColors.ink)
  useSectionColor(madeRef, pageColors.cream)
  useSectionColor(ratesRef, pageColors.ink)
  useSectionColor(peopleRef, pageColors.violet)
  useSectionColor(voicesRef, pageColors.plum)
  useSectionColor(finalRef, pageColors.red)

  // Re-run the motion when the visitor pauses or resumes it.
  const [motionTick, setMotionTick] = useState(0)
  useEffect(() => onMotionChange(() => setMotionTick((t) => t + 1)), [])

  // Opening: the headline rises line by line, the microphone settles in.
  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    if (reducedMotion()) return
    const lines = hero.querySelectorAll('.hero-headline > span')
    const tl = gsap.timeline({ delay: 0.15, defaults: { ease: 'expo.out' } })
    tl.fromTo('.hero-tagline', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8 })
      .fromTo(lines, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.3, stagger: 0.09 }, '-=0.55')
      .fromTo('.hero-headline', { opacity: 1 }, { opacity: 1, duration: 0.01 }, '<')
      .fromTo('.hero-subheadline', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9 }, '-=0.9')
      .fromTo('.hero-cta', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8 }, '-=0.7')
      .fromTo('.hero-object', { opacity: 0, y: 60, rotate: -6 }, { opacity: 1, y: 0, rotate: 0, duration: 1.6 }, '-=1.1')
      .fromTo('.hero-meta', { opacity: 0 }, { opacity: 1, duration: 0.8 }, '-=1')
    const drift = gsap.to('.hero-object', {
      y: -120,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    })
    return () => { tl.kill(); drift.scrollTrigger?.kill(); drift.kill() }
  }, [motionTick])

  // The walk: each room pins and the next one slides over it.
  useEffect(() => {
    const walk = walkRef.current
    if (!walk) return
    if (pausedByVisitor()) return
    const mm = gsap.matchMedia()
    mm.add(WALK_QUERY, () => {
      walk.classList.add('is-walking')
      const panels = Array.from(walk.querySelectorAll<HTMLElement>('[data-chapter]'))
      const triggers: ScrollTrigger[] = []
      panels.forEach((panel, i) => {
        const color = panel.dataset.color ?? pageColors.ink
        const enter = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: panel, start: 'top bottom', end: 'top top', scrub: true },
        })
        enter
          .fromTo(panel.querySelector('.chapter-frame'), { scale: 1.12, yPercent: 8 }, { scale: 1, yPercent: 0 }, 0)
          .fromTo(panel.querySelectorAll('.chapter-line'), { y: 56, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08 }, 0.2)
          .fromTo(panel.querySelector('.chapter-object'), { y: 120, opacity: 0, rotate: 4 }, { y: 0, opacity: 1, rotate: 0 }, 0.25)
        triggers.push(
          ScrollTrigger.create({
            trigger: panel,
            start: 'top top',
            end: () => (i === panels.length - 1 ? 'bottom top' : `+=${window.innerHeight}`),
            pin: true,
            pinSpacing: false,
            onEnter: () => { setPageColor(color); if (counterRef.current) counterRef.current.textContent = String(i + 1).padStart(2, '0') },
            onEnterBack: () => { setPageColor(color); if (counterRef.current) counterRef.current.textContent = String(i + 1).padStart(2, '0') },
          }),
        )
        if (enter.scrollTrigger) triggers.push(enter.scrollTrigger)
      })
      const path = threadRef.current?.querySelector('path')
      let draw: gsap.core.Tween | undefined
      if (path) {
        draw = gsap.fromTo(path, { strokeDasharray: 1, strokeDashoffset: 1 }, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: { trigger: walk, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
        })
        if (draw.scrollTrigger) triggers.push(draw.scrollTrigger)
      }
      return () => {
        triggers.forEach((t) => t.kill(true))
        draw?.kill()
        gsap.set(panels.flatMap((panel) => [panel.querySelector('.chapter-frame'), panel.querySelector('.chapter-object'), ...panel.querySelectorAll('.chapter-line')]).filter(Boolean), { clearProps: 'transform,opacity' })
        walk.classList.remove('is-walking')
      }
    })
    return () => mm.revert()
  }, [motionTick])

  // Lifted objects drift a little against the scroll.
  useEffect(() => {
    if (reducedMotion()) return
    const tweens = gsap.utils.toArray<HTMLElement>('[data-drift]').map((el) =>
      gsap.fromTo(el, { y: 40 }, { y: -40, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }),
    )
    return () => tweens.forEach((t) => { t.scrollTrigger?.kill(); t.kill() })
  }, [motionTick])

  const team = engineers.filter((e) => ['matthew', 'ray', 'wayne'].includes(e.id))

  return (
    <div>
      <JsonLd id="home-organization" data={organizationSchema} />
      <JsonLd id="home-localbusiness" data={localBusinessSchema} />
      <JsonLd id="home-website" data={websiteSchema} />

      {/* Opening: the B Room, lit violet */}
      <section ref={heroRef} className="relative flex min-h-[100svh] items-end overflow-hidden bg-[#0C0A12]">
        <div className="absolute inset-0">
          <picture className="block h-full w-full">
            <source media="(max-width: 767px)" srcSet="/images/hero-b-room-portrait.webp" />
            <source srcSet="/images/hero-b-room-1280.webp 1280w, /images/hero-b-room-1920.webp 1920w" sizes="100vw" />
            <img
              src="/images/hero-b-room-1920.webp"
              alt={studioImages.bRoomViolet.alt}
              width={1920}
              height={1080}
              className="h-full w-full object-cover object-[50%_38%]"
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[rgba(12,10,18,0.7)] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-[#0C0A12] via-[rgba(12,10,18,0.55)] to-transparent" />
        </div>

        <img
          src={studioImages.cutMic.src}
          alt=""
          width={studioImages.cutMic.width}
          height={studioImages.cutMic.height}
          fetchPriority="high"
          decoding="async"
          className="hero-object lifted pointer-events-none absolute right-[-6%] top-[14%] z-[5] w-[58%] max-w-[760px] opacity-0 sm:right-[2%] sm:top-[12%] sm:w-[42%] lg:right-[4%] lg:top-[10%] lg:w-[38%]"
        />

        <div className="relative z-10 w-full px-[clamp(1.25rem,5vw,4rem)] pb-28 pt-40 sm:pb-[clamp(3rem,7vw,5.5rem)]">
          <div className="mx-auto grid max-w-[1400px] gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <p className="hero-tagline eyebrow text-[#F2B11F] opacity-0">Recording studio · Deep Ellum, Dallas</p>
              <h1 className="hero-headline rise mt-5 font-display text-[clamp(3.6rem,11.5vw,10.5rem)] font-extrabold leading-[0.86] text-[#F5F0E8]">
                <span>Record Your</span>{' '}
                <span>Legacy</span>
              </h1>
              <p className="hero-subheadline font-voice mt-7 max-w-[34rem] text-[clamp(1.5rem,2.6vw,2.1rem)] leading-[1.2] text-[#F5F0E8] opacity-0">
                Two rooms, one booth, lit all night on Main Street.
              </p>
              <div className="hero-cta mt-9 flex flex-wrap items-center gap-x-8 gap-y-4 opacity-0">
                <a href={BOOKING_HANDOFF_URL} className="btn-gold btn-press font-body">Book a session</a>
                <Link to="/studio" className="link-live font-body text-[1rem] font-medium text-[#F5F0E8]">Walk the rooms</Link>
              </div>
            </div>
            <address className="hero-meta hidden font-body text-[0.95rem] not-italic leading-[1.75] text-[rgba(245,240,232,0.8)] opacity-0 lg:block lg:text-right">
              <span className="eyebrow mb-3 block text-[#F2B11F]">Find the studio</span>
              <span className="block">{contact.addressLine1}</span>
              <span className="block">{contact.addressLine2}</span>
              <a href={`tel:${contact.phoneE164}`} className="link-live text-[#F5F0E8]">{contact.phone}</a>
            </address>
          </div>
        </div>
      </section>

      {/* The walk: five rooms, each one pins and the next slides over it */}
      <div ref={walkRef} className="relative" aria-label="A walk through the studio">
        {/* GSAP wraps each pinned room in its own spacer, so this rail is always in the tree and only shown by class */}
        <div className="walk-rail pointer-events-none absolute inset-y-0 left-0 z-30 hidden w-[clamp(1.25rem,5vw,4rem)]" aria-hidden="true">
            <div ref={threadRef} className="sticky top-0 flex h-[100svh] flex-col items-center justify-center gap-4 py-24">
              <span ref={counterRef} className="font-body text-[0.72rem] font-semibold tabular-nums tracking-[0.2em] text-[#F2B11F]">01</span>
              <Thread className="h-[46vh] w-6" />
              <span className="font-body text-[0.72rem] font-semibold tabular-nums tracking-[0.2em] text-[rgba(245,240,232,0.5)]">05</span>
            </div>
          </div>
        {chapters.map((c, i) => (
          <section
            key={c.id}
            id={`room-${c.id}`}
            data-chapter
            data-color={c.color}
            style={{ backgroundColor: c.color, zIndex: i + 1 }}
            className="relative flex items-center overflow-hidden px-[clamp(1.25rem,5vw,4rem)] py-20 lg:min-h-[100svh] lg:py-0"
          >
            <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-x-12 gap-y-10 lg:grid-cols-[5fr_7fr] lg:gap-x-20">
              <div className="walk-copy lg:pl-8">
                <p className="chapter-line eyebrow text-[#F2B11F]">{c.eyebrow}</p>
                <h2 className="chapter-line mt-4 font-display text-[clamp(2.5rem,5.6vw,5.5rem)] font-extrabold leading-[0.94] text-[#F5F0E8]">
                  {c.title}
                </h2>
                <p className="chapter-line font-voice mt-5 max-w-[30rem] text-[clamp(1.35rem,2.1vw,1.75rem)] leading-[1.25] text-[rgba(245,240,232,0.92)]">
                  {c.voice}
                </p>
                <p className="chapter-line mt-5 max-w-[30rem] font-body text-[1.02rem] leading-[1.7] text-[rgba(245,240,232,0.72)]">{c.body}</p>
                <div className="chapter-line mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
                  <a href={BOOKING_HANDOFF_URL} className="btn-gold btn-press font-body !px-7 !py-3.5 !text-[0.95rem]">Book a session</a>
                  <Link to={c.link.to} className="link-live font-body text-[1rem] font-medium text-[#F5F0E8]">{c.link.label}</Link>
                </div>
              </div>
              <div className="walk-picture relative order-first lg:order-none lg:pr-4">
                <Frame
                  image={c.image}
                  shape={i % 2 === 0 ? 'arch' : 'pill'}
                  ring
                  priority={i === 0}
                  className={`chapter-frame aspect-[4/5] w-full sm:aspect-[5/4] lg:max-h-[78svh] ${i % 2 === 0 ? '' : 'sm:aspect-[16/10]'}`}
                  imgClassName={c.focus ?? ''}
                />
                {c.object && (
                  <img
                    src={c.object.src}
                    alt={c.object.alt}
                    width={c.object.width}
                    height={c.object.height}
                    loading="lazy"
                    decoding="async"
                    className={`chapter-object lifted pointer-events-none absolute z-10 ${c.objectClass ?? ''}`}
                  />
                )}
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* On the wall: a cream room, the plaque lifted out */}
      <section ref={madeRef} className="relative z-10 bg-[#F2E9DA] px-[clamp(1.25rem,5vw,4rem)] py-[clamp(5rem,12vw,10rem)] text-[#15101F]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-x-16 gap-y-14 lg:grid-cols-[6fr_6fr]">
          <div className="reveal">
            <p className="eyebrow text-[#7A5306]">Made here</p>
            <h2 className="mt-4 font-display text-[clamp(2.75rem,6vw,6rem)] font-extrabold leading-[0.92] text-[#15101F]">
              Records with a plaque on the wall.
            </h2>
            <p className="font-voice mt-6 max-w-[30rem] text-[clamp(1.4rem,2.2vw,1.85rem)] leading-[1.22] text-[#3A2A3F]">
              The same rooms, the same engineers, booked by the hour.
            </p>
            <ul className="mt-10 border-t border-[rgba(21,16,31,0.18)]">
              {credits.map((name) => (
                <li key={name} className="flex items-baseline justify-between gap-6 border-b border-[rgba(21,16,31,0.18)] py-4">
                  <span className="font-display text-[clamp(1.6rem,3vw,2.6rem)] font-bold leading-none tracking-[-0.02em]">{name}</span>
                  <span className="font-body text-[0.8rem] uppercase tracking-[0.16em] text-[rgba(21,16,31,0.6)]">Ray Dallas · credit</span>
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link to="/engineers/ray" className="btn-press inline-flex items-center justify-center rounded-full bg-[#15101F] px-8 py-4 font-body text-[1rem] font-semibold text-[#F2E9DA] transition-colors duration-300 hover:bg-[#2A1657]">
                Book with Ray
              </Link>
              <Link to="/engineers" className="link-live font-body text-[1rem] font-medium text-[#15101F]">Meet the whole team</Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="frame frame-round aspect-square w-full bg-[#E6D9C2]" aria-hidden="true" />
            <img
              data-drift
              src={studioImages.cutPlaque.src}
              alt={studioImages.cutPlaque.alt}
              width={studioImages.cutPlaque.width}
              height={studioImages.cutPlaque.height}
              loading="lazy"
              decoding="async"
              className="lifted absolute left-1/2 top-1/2 w-[58%] -translate-x-1/2 -translate-y-1/2 rotate-[-4deg]"
            />
            <Frame
              image={studioImages.plaques}
              shape="soft"
              className="absolute -bottom-8 -left-4 w-[42%] rotate-[3deg] shadow-[0_24px_60px_rgba(21,16,31,0.35)] sm:-left-10"
            />
          </div>
        </div>
      </section>

      {/* Rates */}
      <section ref={ratesRef} className="relative z-10 overflow-hidden bg-[#0C0A12] px-[clamp(1.25rem,5vw,4rem)] py-[clamp(5rem,12vw,10rem)]">
        <img
          data-drift
          src={studioImages.cutOutboard.src}
          alt=""
          width={studioImages.cutOutboard.width}
          height={studioImages.cutOutboard.height}
          loading="lazy"
          decoding="async"
          className="lifted pointer-events-none absolute -right-[12%] top-[6%] hidden w-[46%] max-w-[760px] opacity-90 lg:block"
        />
        <div className="relative mx-auto max-w-[1400px]">
          <div className="reveal max-w-[40rem]">
            <p className="eyebrow text-[#F2B11F]">Rates</p>
            <h2 className="mt-4 font-display text-[clamp(2.75rem,6vw,6rem)] font-extrabold leading-[0.92] text-[#F5F0E8]">
              Published rates. No surprises.
            </h2>
            <p className="font-voice mt-6 max-w-[28rem] text-[clamp(1.4rem,2.2vw,1.85rem)] leading-[1.22] text-[rgba(245,240,232,0.9)]">
              Book the hours; the room and the engineer come with them.
            </p>
          </div>
          <ul className="reveal mt-14 max-w-[52rem] border-t border-[rgba(245,240,232,0.16)]">
            {rateCard.map((service) => (
              <li key={service.title} className="border-b border-[rgba(245,240,232,0.16)]">
                <Link to="/pricing" className="group grid grid-cols-[minmax(0,1fr)_auto] gap-x-8 gap-y-2 py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_auto] md:items-baseline">
                  <h3 className="font-display text-[clamp(1.6rem,2.8vw,2.4rem)] font-bold leading-[1.05] tracking-[-0.02em] text-[#F5F0E8] transition-colors duration-300 group-hover:text-[#F2B11F]">{service.title}</h3>
                  <p className="col-span-2 font-body text-[0.98rem] leading-[1.65] text-[rgba(245,240,232,0.68)] md:col-span-1">{service.body}</p>
                  <p className="col-start-2 row-start-1 whitespace-nowrap font-body text-[1.05rem] font-semibold tabular-nums text-[#F2B11F] md:col-start-auto md:row-start-auto">{service.price}</p>
                </Link>
              </li>
            ))}
          </ul>
          <div className="reveal mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a href={BOOKING_HANDOFF_URL} className="btn-gold btn-press font-body">Book a session</a>
            <Link to="/pricing" className="link-live font-body text-[1rem] font-medium text-[#F5F0E8]">Every rate and package</Link>
          </div>
        </div>
      </section>

      {/* The people */}
      <section ref={peopleRef} className="relative z-10 bg-[#2A1657] px-[clamp(1.25rem,5vw,4rem)] py-[clamp(5rem,12vw,10rem)]">
        <div className="mx-auto max-w-[1400px]">
          <div className="reveal flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div className="max-w-[40rem]">
              <p className="eyebrow text-[#F2B11F]">The people in the room</p>
              <h2 className="mt-4 font-display text-[clamp(2.75rem,6vw,6rem)] font-extrabold leading-[0.92] text-[#F5F0E8]">
                You book the engineer, not a desk.
              </h2>
            </div>
            <Link to="/engineers" className="link-live font-body text-[1rem] font-medium text-[#F5F0E8]">All profiles</Link>
          </div>
          <ul className="mt-14 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-3">
            {team.map((person, i) => {
              const photo = person.id === 'matthew' ? studioImages.ownerRooftop : person.id === 'ray' ? studioImages.teamRay : studioImages.teamWayne
              return (
                <li key={person.id} className="reveal">
                  <Link to={`/engineers/${person.id}`} className="group block">
                    <Frame
                      image={photo}
                      shape={i === 1 ? 'pill' : 'arch'}
                      ring={i === 1}
                      className="aspect-[4/5] w-full"
                      imgClassName={`transition-transform duration-[600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] ${person.id === 'matthew' ? 'object-[50%_20%]' : ''}`}
                    />
                    <p className="mt-6 font-display text-[1.75rem] font-bold leading-none tracking-[-0.02em] text-[#F5F0E8] transition-colors duration-300 group-hover:text-[#F2B11F]">{person.name}</p>
                    <p className="mt-2 font-body text-[0.95rem] text-[rgba(245,240,232,0.7)]">{person.specialty}</p>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* Voices */}
      <section ref={voicesRef} className="relative z-10 bg-[#3A1540] px-[clamp(1.25rem,5vw,4rem)] py-[clamp(5rem,12vw,10rem)]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-[4fr_8fr]">
          <div className="reveal">
            <p className="eyebrow text-[#F2B11F]">What artists say</p>
            <h2 className="mt-4 font-display text-[clamp(2.5rem,4.6vw,4.5rem)] font-extrabold leading-[0.94] text-[#F5F0E8]">Heard it here.</h2>
            <Link to="/reviews" className="link-live mt-8 inline-block font-body text-[1rem] font-medium text-[#F5F0E8]">Read every review</Link>
          </div>
          <ul className="border-t border-[rgba(245,240,232,0.16)]">
            {reviews.slice(0, 3).map((review) => (
              <li key={review.author} className="reveal border-b border-[rgba(245,240,232,0.16)] py-9">
                <Stars rating={review.rating} />
                <blockquote className="mt-5">
                  <p className="font-voice max-w-[30ch] text-[clamp(1.5rem,2.8vw,2.5rem)] leading-[1.18] text-[#F5F0E8]">“{review.body}”</p>
                  <footer className="mt-4 font-body text-[0.9rem] text-[rgba(245,240,232,0.7)]"><span className="font-semibold text-[#F5F0E8]">{review.author}</span> · published on Legacy’s site</footer>
                </blockquote>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Final: the booth */}
      <section ref={finalRef} className="relative z-10 overflow-hidden bg-[#4A0D13] px-[clamp(1.25rem,5vw,4rem)] py-[clamp(5rem,12vw,10rem)]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-x-16 gap-y-12 lg:grid-cols-[6fr_6fr]">
          <div className="reveal">
            <p className="eyebrow text-[#F2B11F]">Book the booth</p>
            <h2 className="mt-4 font-display text-[clamp(2.75rem,6.4vw,6.5rem)] font-extrabold leading-[0.9] text-[#F5F0E8]">
              Your session starts with a date.
            </h2>
            <p className="font-voice mt-6 max-w-[28rem] text-[clamp(1.4rem,2.2vw,1.85rem)] leading-[1.22] text-[rgba(245,240,232,0.9)]">
              Pick a room, pick a time, bring the song.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a href={BOOKING_HANDOFF_URL} className="btn-gold btn-press font-body">Book a session</a>
              <a href={`tel:${contact.phoneE164}`} className="link-live font-body text-[1rem] font-medium text-[#F5F0E8]">Call {contact.phone}</a>
            </div>
          </div>
          <Frame image={studioImages.isoBoothWide} shape="pill" ring className="reveal aspect-[4/5] w-full sm:aspect-[16/10] lg:aspect-[4/3]" />
        </div>
      </section>
    </div>
  )
}
