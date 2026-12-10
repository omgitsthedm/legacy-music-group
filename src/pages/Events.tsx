import { Instagram, Mail } from 'lucide-react'
import PageOpener from '../components/PageOpener'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { contact } from '../lib/data'
import { studioImages } from '../lib/studio-images'

const rowClass =
  'group flex items-center justify-between gap-6 border-b border-[rgba(241,234,223,0.14)] py-6 font-display text-[clamp(1.4rem,2.4vw,2rem)] font-bold tracking-[-0.02em] text-[#f1eadf] transition-colors duration-300 hover:text-[#c99b58]'
const iconClass = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgba(241,234,223,0.24)] text-[#c99b58] transition-colors duration-300 group-hover:border-[#c99b58] group-hover:bg-[#c99b58] group-hover:text-[#0b0a08]'

export default function Events() {
  usePageColor(pageColors.violetDeep)
  useSeo({ title: 'Studio Updates', description: 'Follow Legacy Music Group for current studio updates and event announcements.', path: '/events' })
  return (
    <div className="pt-20">
      <JsonLd id="events-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Studio Updates', path: '/events' }])} />
      <PageOpener
        eyebrow="Studio updates"
        title="Studio updates"

        body="Legacy publishes studio news and event announcements on Instagram."
        image={studioImages.loungeMural}
        shape="soft"
        cta={null}
      >
        <ul className="mt-10 max-w-[32rem] border-t border-[rgba(241,234,223,0.14)]">
          <li>
            <a href={contact.social.instagram} target="_blank" rel="noopener noreferrer" className={rowClass}>
              Follow Instagram <span className={iconClass}><Instagram size={18} aria-hidden="true" /></span>
            </a>
          </li>
          <li>
            <a href={`mailto:${contact.email}`} className={rowClass}>
              Email the studio <span className={iconClass}><Mail size={18} aria-hidden="true" /></span>
            </a>
          </li>
        </ul>
      </PageOpener>
      <CloseCall
        image={studioImages.loungeDay}
        shape="round"
        secondary={{ to: '/studio', label: 'See the rooms' }}
      />
    </div>
  )
}
