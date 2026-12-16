import { useMemo } from 'react'
import Frame from '../components/Frame'
import { studioDraft } from '../lib/handoff'
import PageOpener from '../components/PageOpener'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { gearList } from '../lib/data'
import { studioImages } from '../lib/studio-images'
import { buildBreadcrumbSchema, buildItemListSchema } from '../lib/schemas'

const CATEGORY_ORDER: Array<typeof gearList[number]['category']> = [
  'console',
  'software',
  'microphone',
  'preamp',
  'compressor',
  'outboard',
  'monitor',
  'instrument',
]

const CATEGORY_LABEL: Record<typeof gearList[number]['category'], string> = {
  console: 'Console & Summing',
  software: 'DAWs',
  microphone: 'Microphones',
  preamp: 'Preamps',
  compressor: 'Compressors',
  outboard: 'Outboard',
  monitor: 'Monitoring',
  instrument: 'Instruments',
}

const roomPhotos = {
  console: studioImages.controlRoomConsole,
  microphone: studioImages.isoBoothMic,
  outboard: studioImages.outboardRack,
  instrument: studioImages.bRoomKeys,
} as const

export default function Gear() {
  usePageColor(pageColors.linen)

  useSeo({
    title: 'Dallas Studio Gear & Microphones',
    description:
      'Legacy’s published equipment includes a Neumann U 87, AKG C414, Avalon 737, UA Apollo, and C24 control surface. Confirm tools for your session.',
    path: '/gear',
  })

  const grouped = useMemo(() => {
    const map = new Map<string, typeof gearList>()
    for (const item of gearList) {
      const arr = map.get(item.category) ?? []
      arr.push(item)
      map.set(item.category, arr)
    }
    return CATEGORY_ORDER.filter((c) => map.has(c)).map((c) => ({
      category: c,
      label: CATEGORY_LABEL[c],
      items: map.get(c)!,
    }))
  }, [])

  return (
    <div className="pt-20">
      <JsonLd
        id="gear-breadcrumb"
        data={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Studio', path: '/studio' },
          { name: 'Gear', path: '/gear' },
        ])}
      />
      <JsonLd
        id="gear-list"
        data={buildItemListSchema(
          'Studio Gear at Legacy Music Group',
          gearList.map((g) => ({ name: g.name, url: '/gear#' + g.category })),
        )}
      />

      <PageOpener
        title="Studio Gear"
        voice="We track in Pro Tools on an Avid C24. Here’s what’s in the rack and the mic locker."
        body="If your session depends on a particular mic, instrument or plug-in, email us to check availability for your date."
        image={studioImages.detailFaders}
        cta="Check gear availability"
        ctaHref={studioDraft('Studio equipment for my session', ['Equipment I need: ', 'Session type and dates: ', 'What I’m bringing: '])}
        shape="pill"
        focus="object-[50%_60%]"
        secondary={{ to: '/studio', label: 'Back to the studio' }}
        headlineProps={{ 'data-speakable': true }}
      />

      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(2rem,4vw,3rem)]">
        <div className="mx-auto max-w-[1400px]">
          {grouped.map(({ category, label, items }, gi) => (
            <div id={category} key={category} className="gear-category reveal grid grid-cols-1 gap-x-16 gap-y-5 border-t border-[rgba(52,43,36,0.14)] py-10 lg:grid-cols-[5fr_7fr]">
              <div><div className="flex items-baseline gap-4">
                <span className="font-voice text-[1.1rem] text-[#85452f]">{String(gi + 1).padStart(2, '0')}</span>
                <h2 data-speakable className="font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-extrabold leading-[1] tracking-[-0.025em] text-[#342b24]">
                  {label}
                </h2>
              </div>
              {category in roomPhotos && (
                <Frame image={roomPhotos[category as keyof typeof roomPhotos]} className="gear-photo" sizes="(min-width:1024px) 32vw, 86vw"/>
              )}</div>
              <ul className="divide-y divide-[rgba(52,43,36,0.1)]">
                {items.map((item) => (
                  <li key={item.name} className="grid grid-cols-1 gap-x-8 gap-y-1 py-4 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                    <div>
                      <h3 className="font-display text-[1.15rem] font-bold tracking-[-0.01em] text-[#342b24]">{item.name}</h3>
                      {item.brand && <p className="eyebrow mt-1 text-[#85452f]">{item.brand}</p>}
                    </div>
                    {item.description && <p className="font-body text-base leading-[1.6] text-[#655442]">{item.description}</p>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="reveal max-w-[40rem] border-t border-[rgba(52,43,36,0.14)] pt-8 font-body text-base leading-[1.7] text-[#655442] lg:ml-auto lg:w-[58%]">
            <strong className="font-medium text-[#342b24]">Availability.</strong> For a particular microphone, plug-in or software version, check availability when arranging the session.
          </p>
        </div>
      </section>

      <CloseCall
        image={studioImages.controlRoomA}
        cta="Check gear availability"
        ctaHref={studioDraft('Studio equipment for my session', ['Equipment I need: ', 'Session type and dates: ', 'What I’m bringing: '])}
        shape="pill"
        secondary={{ to: '/pricing', label: 'See every rate' }}
      />
    </div>
  )
}
