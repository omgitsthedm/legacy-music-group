import { Link } from 'react-router-dom'
import StudioReview from '../components/StudioReview'
import Frame from '../components/Frame'
import PageOpener from '../components/PageOpener'
import CloseCall from '../components/CloseCall'
import JsonLd from '../components/JsonLd'
import { useSeo } from '../lib/seo'
import { pageColors, usePageColor } from '../lib/page-theme'
import { studioImages } from '../lib/studio-images'
import { buildBreadcrumbSchema } from '../lib/schemas'

const stories = [
  ['booking', 'In session', 'isoBoothMic', '/book', 'Plan a session'],
  ['music', 'At the desk', 'controlRoomConsole', '/music', 'Music sessions'],
  ['lounge', 'Between takes', 'loungeDay', '/studio', 'Tour the studio'],
  ['dallas', 'Deep Ellum', 'bRoomKeys', '/contact', 'Visit Legacy'],
] as const

export default function Reviews() {
  usePageColor(pageColors.sand)
  useSeo({ title: 'Dallas Recording Studio Reviews', description: 'Read what artists and clients say about recording at Legacy Music Group in Deep Ellum, Dallas.', path: '/reviews' })
  return (
    <div className="pt-20">
      <JsonLd id="reviews-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Selected Studio Feedback', path: '/reviews' }])} />
      <PageOpener
        title="Studio reviews"
        body="Four visitors on the studio, the sessions and the lounge in Deep Ellum. Open any excerpt to read the original review on Google."
        image={studioImages.loungeMural}
        shape="arch"
        focus="object-[50%_40%]"
        cta={null}
        secondary={{ to: '/studio', label: 'Explore the studio' }}
      />

      <section className="studio-shell listening-notes" aria-label="Google reviews">
        {stories.map(([key, label, photo, path, link]) => (
          <article key={key}>
            <Frame image={studioImages[photo]} className="notes-photo" sizes="(min-width: 860px) 37vw, 90vw"/>
            <div>
              <h2>{label}</h2>
              <StudioReview review={key}/>
              <Link to={path} className="journey-link">{link}</Link>
            </div>
          </article>
        ))}
      </section>
      <CloseCall
        image={studioImages.loungeViolet}
        shape="pill"
        secondary={{ to: '/pricing', label: 'See every rate' }}
      />
    </div>
  )
}
