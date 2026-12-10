import PageOpener from '../components/PageOpener'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { studioImages } from '../lib/studio-images'

export default function NotFound() {
  usePageColor(pageColors.clay)
  useSeo({ title: 'Page not found', description: 'That page does not exist at Legacy Music Group.', path: '/404', noindex: true })
  return (
    <div className="pt-20">
      <PageOpener
        eyebrow="404"
        title="Page unavailable"

        body="This link no longer leads to a page. Visit the homepage or explore the recording rooms."
        image={studioImages.isoBoothWide}
        shape="round"
        focus="object-[50%_50%]"
        cta="Back to home"
        ctaHref="/"
        secondary={{ to: '/studio', label: 'See the studio' }}
      />
    </div>
  )
}
