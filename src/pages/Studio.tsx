import { Link } from 'react-router-dom'
import { Quote } from 'lucide-react'
import ScrollReveal from '../components/ScrollReveal'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { contact } from '../lib/data'
import { studioImages, type StudioImage } from '../lib/studio-images'
import PageOpener from '../components/PageOpener'
import Frame from '../components/Frame'
import { pageColors, usePageColor } from '../lib/page-theme'

interface Tile {
  image: StudioImage
  caption: string
  /** Grid placement and image box, written out per tile so the mosaic stays deliberate. */
  figure: string
  frame: string
  shape: 'arch' | 'pill' | 'round' | 'soft'
  focus?: string
}

const gallery: Tile[] = [
  {
    image: studioImages.bRoom,
    caption: 'B Room',
    shape: 'soft',
    figure: 'col-span-2 md:col-span-8',
    frame: 'aspect-[3/2]',
  },
  {
    image: studioImages.isoBooth,
    caption: 'ISO booth',
    shape: 'arch',
    figure: 'col-span-2 md:col-span-4 md:row-span-2 md:flex md:flex-col',
    frame: 'aspect-[4/5] md:aspect-auto md:min-h-0 md:flex-1',
  },
  {
    image: studioImages.outboardRack,
    caption: 'Outboard rack',
    shape: 'round',
    figure: 'col-span-1 md:col-span-4',
    frame: 'aspect-square md:aspect-[4/3]',
  },
  {
    image: studioImages.vocalMic,
    caption: 'Vocal microphone',
    shape: 'round',
    figure: 'col-span-1 md:col-span-4',
    frame: 'aspect-square md:aspect-[4/3]',
  },
  {
    image: studioImages.loungeMural,
    caption: 'Lounge',
    shape: 'soft',
    figure: 'col-span-2 md:col-span-7',
    frame: 'aspect-[3/2]',
  },
  {
    image: studioImages.bRoomKeys,
    caption: 'B Room keys',
    shape: 'pill',
    figure: 'col-span-2 md:col-span-5 md:flex md:flex-col',
    frame: 'aspect-[3/2] md:aspect-auto md:min-h-0 md:flex-1',
    focus: 'object-[66%_50%]',
  },
]

const nextPages = [
  {
    to: '/gear',
    label: 'Inside the room',
    title: 'See the full gear list',
    body: 'Console, mics, outboard, monitoring. What makes a session sound like a record.',
  },
  {
    to: '/neighborhoods/deep-ellum',
    label: 'The neighborhood',
    title: 'About Deep Ellum',
    body: 'The address, parking, and what to plan before you arrive.',
  },
  {
    to: '/pricing',
    label: 'Transparent rates',
    title: 'See pricing',
    body: 'Recording, mixing, mastering, and package prices.',
  },
]

export default function Studio() {
  usePageColor(pageColors.ink2)
  useSeo({
    title: 'The Studio',
    description:
      'Inside Legacy Music Group: Control Room A, the B Room, the ISO booth and the lounge at 2815 Main St in Deep Ellum, Dallas.',
    path: '/studio',
  })

  return (
    <div className="pt-20">
      <JsonLd
        id="studio-breadcrumb"
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Studio', path: '/studio' },
        ])}
      />

      <PageOpener
        eyebrow="The space"
        title="The Studio"
        voice="Control Room A, the B Room, an ISO booth and a lounge."
        body="Main Street in Deep Ellum. Two rooms to work in, one booth to sing in, and a lounge with the records on the wall."
        image={studioImages.controlRoomA}
        shape="arch"
        focus="object-[60%_50%]"
        object={studioImages.cutOutboard}
        objectClass="w-[52%] -left-[10%] -bottom-[6%]"
        secondary={{ to: '/gear', label: 'See the gear list' }}
      />

      <section className="px-[clamp(1.25rem,5vw,4rem)] py-[clamp(5rem,11vw,9rem)]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <ScrollReveal>
            <div className="space-y-6">
              <span className="eyebrow text-[#F2B11F]">
                About Legacy
              </span>
              <h2 className="font-display text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02] tracking-[-0.02em] text-[#F5F0E8]">
                A Dallas studio run by Matthew Medlock.
              </h2>
              <p className="font-body text-[1rem] leading-[1.75] text-[#A9A3B8]">
                Legacy is a recording studio and production company on Main Street in Deep Ellum. Owner Matthew Medlock grew up near Memphis and studied Music Business. The studio brings recording and music business support into the same place.
              </p>
              <p className="font-body text-[1rem] leading-[1.75] text-[#A9A3B8]">
                Vocals are a core part of the work. Legacy also records bands, voiceovers, podcasts, and ads, with mixing, mastering, production, and songwriting services. Tell the team what you have and what the project needs next.
              </p>
              <Link
                to="/services"
                className="link-underline inline-flex items-center pb-1 font-body text-[1rem] font-medium text-[#F5F0E8]"
              >
                Explore Our Services
              </Link>
            </div>
          </ScrollReveal>
          <ScrollReveal delay={80}>
            <figure>
              <div className="frame frame-pill">
                <img
                  src={studioImages.controlRoomConsole.src}
                  alt={studioImages.controlRoomConsole.alt}
                  width={studioImages.controlRoomConsole.width}
                  height={studioImages.controlRoomConsole.height}
                  className="h-auto w-full"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="mt-3 font-body text-[0.85rem] text-[#A9A3B8]">Control Room A.</figcaption>
            </figure>
          </ScrollReveal>
        </div>
      </section>

      <section className="bg-[#15111C] px-[clamp(1.25rem,5vw,4rem)] py-[clamp(5rem,11vw,9rem)]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-12 lg:grid-cols-[7fr_5fr] lg:gap-20">
          <ScrollReveal delay={80} className="order-2 lg:order-1">
            <figure>
              <div className="frame frame-arch frame-ring">
                <img
                  src={studioImages.frontDoor.src}
                  alt={studioImages.frontDoor.alt}
                  width={studioImages.frontDoor.width}
                  height={studioImages.frontDoor.height}
                  className="h-auto w-full"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="mt-3 font-body text-[0.85rem] text-[#A9A3B8]">
                The sign over the door at {contact.addressLine1}.
              </figcaption>
            </figure>
          </ScrollReveal>
          <ScrollReveal className="order-1 lg:order-2">
            <div className="space-y-6">
              <span className="eyebrow text-[#F2B11F]">
                Location
              </span>
              <h2 className="font-display text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02] tracking-[-0.02em] text-[#F5F0E8]">
                Rooted in Deep Ellum.
              </h2>
              <p className="font-body text-[1rem] leading-[1.75] text-[#A9A3B8]">
                You will find Legacy at 2815 Main St, Suite A, in Deep Ellum. Save the address, prepare your files, and leave time to park before the session.
              </p>
              <p className="font-body text-[1rem] leading-[1.75] text-[#A9A3B8]">
                Need to load instruments or bring several people? Ask about entry and guest arrangements before you set out.
              </p>
              <dl className="grid max-w-[26rem] grid-cols-2 gap-x-8 border-t border-[rgba(245,240,232,0.14)] pt-5">
                <div>
                  <dt className="font-body text-[0.72rem] uppercase tracking-[1.5px] text-[#A9A3B8]">Neighborhood</dt>
                  <dd className="mt-1 font-display text-[1.5rem] leading-[1.15] text-[#F5F0E8]">Deep Ellum</dd>
                </div>
                <div>
                  <dt className="font-body text-[0.72rem] uppercase tracking-[1.5px] text-[#A9A3B8]">City</dt>
                  <dd className="mt-1 font-display text-[1.5rem] leading-[1.15] text-[#F5F0E8]">Dallas, TX</dd>
                </div>
              </dl>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Owner-written quote (sourced from Google Business Profile) */}
      <section className="bg-[#15111C] px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(4rem,8vw,6rem)]">
        <div className="mx-auto max-w-[1400px] border-t border-[rgba(245,240,232,0.14)] pt-12">
          <ScrollReveal>
            <div className="flex max-w-[54rem] items-start gap-5">
              <Quote size={30} className="mt-1 shrink-0 -scale-x-100 text-[#F2B11F]" aria-hidden />
              <div>
                <p
                  data-speakable
                  className="font-voice text-[clamp(1.6rem,3vw,2.5rem)] leading-[1.25] text-[#F5F0E8]"
                >
                  {contact.ownerTagline}
                </p>
                <p className="mt-5 font-body text-[0.8rem] uppercase tracking-[2px] text-[#A9A3B8]">
                  From Legacy Music Group
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="px-[clamp(1.25rem,5vw,4rem)] py-[clamp(5rem,11vw,9rem)]">
        <div className="mx-auto max-w-[1400px]">
          <ScrollReveal>
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
              <div>
                <span className="eyebrow text-[#F2B11F]">
                  Gallery
                </span>
                <h2 className="mt-2 font-display text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02] tracking-[-0.02em] text-[#F5F0E8]">
                  Inside Legacy
                </h2>
              </div>
              <p className="max-w-[20rem] font-body text-[0.9rem] leading-[1.6] text-[#A9A3B8]">
                Photographs and video stills taken inside the studio.
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-12 md:gap-x-5 md:gap-y-7">
            {gallery.map((tile) => (
              <figure key={tile.caption} className={tile.figure}>
                <Frame image={tile.image} shape={tile.shape} className={tile.frame} imgClassName={tile.focus ?? ''} />
                <figcaption className="mt-3 font-body text-[0.85rem] text-[#A9A3B8]">{tile.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Where to go next */}
      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(5rem,11vw,9rem)]">
        <div className="mx-auto max-w-[1400px]">
          <ul className="border-t border-[rgba(245,240,232,0.14)]">
            {nextPages.map((page) => (
              <li key={page.to} className="border-b border-[rgba(245,240,232,0.14)]">
                <Link
                  to={page.to}
                  className="group grid grid-cols-1 gap-x-10 gap-y-2 py-7 md:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,5fr)] md:items-baseline md:py-9"
                >
                  <span className="eyebrow text-[#F2B11F]">
                    {page.label}
                  </span>
                  <span className="font-display text-[clamp(1.6rem,2.6vw,2.25rem)] leading-[1.1] text-[#F5F0E8] transition-colors duration-300 group-hover:text-[#F2B11F]">
                    {page.title}
                  </span>
                  <span className="font-body text-[0.95rem] leading-[1.6] text-[#A9A3B8]">{page.body}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
