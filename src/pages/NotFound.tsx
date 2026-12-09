import PageOpener from '../components/PageOpener'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { studioImages } from '../lib/studio-images'

export default function NotFound() {
  usePageColor(pageColors.red)
  useSeo({ title: 'Page not found', description: 'That page does not exist at Legacy Music Group.', path: '/404', noindex: true })
  return (
    <div className="pt-20">
      <PageOpener
        eyebrow="404"
        title="That room doesn’t exist."
        voice="The booth does. Try the front door."
        body="The link may be old or mistyped. Everything on the site is one click from the home page."
        image={studioImages.isoBoothWide}
        shape="round"
        focus="object-[50%_50%]"
        object={studioImages.cutMic}
        objectClass="w-[44%] -right-[6%] -bottom-[4%]"
        cta="Back to home"
        ctaHref="/"
        secondary={{ to: '/studio', label: 'See the studio' }}
      />
    </div>
  )
}
