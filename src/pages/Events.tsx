import { Instagram, Mail, Phone } from 'lucide-react'
import PageOpener from '../components/PageOpener'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { contact } from '../lib/data'
import { studioImages } from '../lib/studio-images'

const rowClass =
  'group flex items-center justify-between gap-6 border-b border-[rgba(245,240,232,0.14)] py-6 font-display text-[clamp(1.4rem,2.4vw,2rem)] font-bold tracking-[-0.02em] text-[#F5F0E8] transition-colors duration-300 hover:text-[#F2B11F]'
const iconClass = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgba(245,240,232,0.24)] text-[#F2B11F] transition-colors duration-300 group-hover:border-[#F2B11F] group-hover:bg-[#F2B11F] group-hover:text-[#0C0A12]'

export default function Events() {
  usePageColor(pageColors.violetDeep)
  useSeo({ title: 'Studio Updates', description: 'Follow Legacy Music Group for current studio updates and event announcements.', path: '/events' })
  return (
    <div className="pt-20">
      <JsonLd id="events-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Studio Updates', path: '/events' }])} />
      <PageOpener
        eyebrow="Studio updates"
        title="See what’s next."
        voice="News lands on Instagram first. Then on the door."
        body="Find studio news and event announcements on Legacy’s Instagram. Check the date, location, and entry details on the current post before making plans."
        image={studioImages.loungeMural}
        shape="soft"
        object={studioImages.cutPiano}
        objectClass="w-[60%] -left-[10%] -bottom-[6%]"
        cta={null}
      >
        <ul className="mt-10 max-w-[32rem] border-t border-[rgba(245,240,232,0.14)]">
          <li>
            <a href={contact.social.instagram} target="_blank" rel="noopener noreferrer" className={rowClass}>
              Follow Instagram <span className={iconClass}><Instagram size={18} aria-hidden="true" /></span>
            </a>
          </li>
          <li>
            <a href={`tel:${contact.phoneE164}`} className={rowClass}>
              Call the studio <span className={iconClass}><Phone size={18} aria-hidden="true" /></span>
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
        eyebrow="Between announcements"
        title={
          <>
            The rooms are open
            <br />
            every day.
          </>
        }
        voice="Book the hours; the room and the engineer come with them."
        image={studioImages.loungeDay}
        shape="round"
        object={studioImages.cutPlaque}
        objectClass="w-[34%] -right-[2%] -bottom-[4%]"
        secondary={{ to: '/studio', label: 'See the rooms' }}
      />
    </div>
  )
}
