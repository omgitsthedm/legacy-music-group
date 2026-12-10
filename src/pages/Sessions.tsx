import { useRef } from 'react'
import { Link } from 'react-router-dom'
import JsonLd from '../components/JsonLd'
import StudioPhoto from '../components/StudioPhoto'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'
import { pageColors, usePageColor } from '../lib/page-theme'
import { useStudioScenes } from '../lib/studio-motion'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { useSeo } from '../lib/seo'

const sessions = {
  music: {
    heading: 'Music', label: 'Recording & production', path: '/music', color: pageColors.linen,
    description: 'Vocal tracking, instrument recording, production and mixing in Deep Ellum, Dallas.',
    lead: 'For the song you can’t leave alone.',
    body: 'From the first vocal to the mix you take home. Recording, production and engineering for artists, bands and songwriters in Dallas.',
    photo: 'b-room-instruments', detail: 'control-room-night', caption: 'Keys and guitar in the B Room, Deep Ellum.',
    notes: [
      { title: 'Hip-hop & R&B', body: 'Cut the lead, then the doubles, harmonies and ad-libs. Bring your instrumental or stems and a reference for the sound. Build the performance layer by layer, then shape the mix.', link: '/services/rap-recording', text: 'Rap vocal sessions' },
      { title: 'Bands & songwriters', body: 'A new arrangement or a record already taking shape. For live recording, include the lineup and instruments. For overdubs, bring a rough mix so the engineer can hear what’s there.', link: '/studio', text: 'The recording rooms' },
      { title: 'Mixing & mastering', body: 'Give each part its place. Mixing starts with individual tracks; mastering starts with the finished mix. Send the files, a reference and your intended release format.', link: '/pricing', text: 'Studio rates' },
    ],
    inquiry: 'Send a rough track if you have one, your lineup and a few preferred dates. We’ll work out the right session with you.',
    related: { path: '/spoken-word', label: 'Explore spoken-word recording' },
  },
  speech: {
    heading: 'Spoken word', label: 'Narration & voice recording', path: '/spoken-word', color: pageColors.biscuit,
    description: 'Narration, voiceover and podcast recording in Dallas. Session inquiries for audiobooks, commercials and voice for film and television.',
    lead: 'The story is in the telling.',
    body: 'For the words you’ve written and the voice that brings them to life. Audiobooks, podcasts and voice for picture, recorded in Deep Ellum.',
    photo: 'vocal-mic-portrait', detail: 'vocal-booth-red', caption: 'The isolated vocal booth at Legacy Music Group.',
    notes: [
      { title: 'Audiobook narration', body: 'Give the words room to land. Send a sample chapter, manuscript word count and your publisher’s delivery requirements. Include any editing or pickups you’ll need.' },
      { title: 'Voice for film & television', body: 'Documentary narration, commercial reads and voiceover. Share the script, timing and delivery date. If a director will join remotely or a read must match picture, include those requirements for the studio to confirm.', link: '/services/voiceover', text: 'Voiceover sessions' },
      { title: 'Podcasts & interviews', body: 'Record the conversation clearly. Tell us how many people are recording, how long the episode will run and whether you’re planning a series.', link: '/services/podcasts', text: 'Podcast sessions' },
    ],
    inquiry: 'Email your script length, preferred dates and the files you’ll need. We’ll help you plan the recording.',
    related: { path: '/music', label: 'Explore music recording' },
  },
} as const

export default function Sessions({ type }: { type: keyof typeof sessions }) {
  const s = sessions[type]
  usePageColor(s.color)
  const root = useRef<HTMLDivElement>(null)
  useStudioScenes(root)
  useSeo({ title: type === 'music' ? 'Music Recording in Dallas' : 'Spoken Word Recording in Dallas', description: s.description, path: s.path })
  return <div ref={root} className={`studio-journey session-journey session-${type}`}>
    <JsonLd id="sessions-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: s.heading, path: s.path }])} />
    <section className="session-opening" data-scene-color={s.color}>
      <div className="journey-shell session-title"><p className="journey-eyebrow">{s.label} · Dallas</p><h1>{s.heading}</h1></div>
      <div className="journey-shell session-opening-grid"><figure className="session-hero-photo"><StudioPhoto name={s.photo} alt={s.caption} priority sizes="(min-width: 900px) 56vw, 100vw" /><figcaption>{s.caption}</figcaption></figure><div className="session-lead"><h2><em>{s.lead}</em></h2><p>{s.body}</p><a className="journey-button" href={BOOKING_HANDOFF_URL} data-legacy-event="booking_start">Email the studio</a></div></div>
    </section>
    <section className="session-services" data-scene-color={pageColors.oat}><div className="journey-shell">{s.notes.map(note => <article key={note.title}><h2>{note.title}</h2><div><p>{note.body}</p>{'link' in note && <Link className="journey-link" to={note.link}>{note.text}</Link>}</div></article>)}</div></section>
    <section className="session-close" data-scene-color={pageColors.linen}><StudioPhoto name={s.detail} alt={type === 'music' ? 'Control Room A console in evening light.' : 'Microphone and recording screen inside the red vocal booth.'} className="session-detail-photo" sizes="100vw" /><div className="journey-shell session-close-copy"><h2>Plan your<br /><em>session.</em></h2><div><p>{s.inquiry}</p><a className="journey-button" href={BOOKING_HANDOFF_URL} data-legacy-event="booking_start">Email the studio</a><Link className="journey-link" to={s.related.path}>{s.related.label}</Link></div></div></section>
  </div>
}
