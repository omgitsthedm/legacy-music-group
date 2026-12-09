import { useMemo } from 'react'
import PageOpener from '../components/PageOpener'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { gearList } from '../lib/data'
import { studioImages } from '../lib/studio-images'
import { buildBreadcrumbSchema, buildProductSchema, buildItemListSchema } from '../lib/schemas'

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

export default function Gear() {
  usePageColor(pageColors.ink)

  useSeo({
    title: 'Studio Gear — Console, Microphones, Outboard',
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
          gearList.map((g) => ({ name: g.name, url: '/gear' })),
        )}
      />
      {gearList.map((g, i) => (
        <JsonLd
          key={g.name}
          id={`gear-${i}`}
          data={buildProductSchema({
            name: g.name,
            brand: g.brand,
            category: g.category,
            description: g.description,
          })}
        />
      ))}

      <PageOpener
        eyebrow="Inside the room"
        title="Studio Gear"
        voice="Avid C24. Pro Tools. Avalon and Apollo in the rack."
        body="A useful session starts with the right setup. This follows Legacy’s published gear list; ask about the tools your project needs."
        image={studioImages.detailFaders}
        shape="pill"
        focus="object-[50%_60%]"
        object={studioImages.cutOutboard}
        objectClass="w-[62%] -left-[10%] -bottom-[4%]"
        secondary={{ to: '/studio', label: 'Back to the studio' }}
        headlineProps={{ 'data-speakable': true }}
      />

      <section className="px-[clamp(1.25rem,5vw,4rem)] pb-[clamp(2rem,4vw,3rem)]">
        <div className="mx-auto max-w-[1400px]">
          {grouped.map(({ category, label, items }, gi) => (
            <div key={category} className="reveal grid grid-cols-1 gap-x-16 gap-y-5 border-t border-[rgba(245,240,232,0.14)] py-10 lg:grid-cols-[5fr_7fr]">
              <div className="flex items-baseline gap-4">
                <span className="font-voice text-[1.1rem] text-[#F2B11F]">{String(gi + 1).padStart(2, '0')}</span>
                <h2 data-speakable className="font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-extrabold leading-[1] tracking-[-0.025em] text-[#F5F0E8]">
                  {label}
                </h2>
              </div>
              <ul className="divide-y divide-[rgba(245,240,232,0.1)]">
                {items.map((item) => (
                  <li key={item.name} className="grid grid-cols-1 gap-x-8 gap-y-1 py-4 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                    <div>
                      <h3 className="font-display text-[1.15rem] font-bold tracking-[-0.01em] text-[#F5F0E8]">{item.name}</h3>
                      {item.brand && <p className="eyebrow mt-1 text-[#F2B11F]">{item.brand}</p>}
                    </div>
                    {item.description && <p className="font-body text-[0.95rem] leading-[1.6] text-[rgba(245,240,232,0.66)]">{item.description}</p>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="reveal max-w-[40rem] border-t border-[rgba(245,240,232,0.14)] pt-8 font-body text-[0.95rem] leading-[1.7] text-[rgba(245,240,232,0.66)] lg:ml-auto lg:w-[58%]">
            <strong className="font-medium text-[#F5F0E8]">A note on the list:</strong> this follows Legacy’s published equipment page. If your project needs a specific mic, plugin, or app version, confirm it with the studio before booking.
          </p>
        </div>
      </section>

      <CloseCall
        eyebrow="Hear it in the room"
        title={
          <>
            The rack is patched.
            <br />
            Pick a time.
          </>
        }
        voice="U 87 through the 737, straight into Pro Tools."
        image={studioImages.controlRoomA}
        shape="pill"
        object={studioImages.cutConsole}
        objectClass="w-[70%] -left-[12%] -bottom-[2%]"
        secondary={{ to: '/pricing', label: 'See every rate' }}
      />
    </div>
  )
}
