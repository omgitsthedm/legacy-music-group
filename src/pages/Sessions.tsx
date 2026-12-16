import { GuideLink } from '../components/GuideLink'
import SoundBlocks from '../components/SoundBlocks'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import JsonLd from '../components/JsonLd'
import StudioPhoto from '../components/StudioPhoto'
import StudioReview from '../components/StudioReview'
import { studioDraft } from '../lib/handoff'
import { pageColors, usePageColor } from '../lib/page-theme'
import { useStudioScenes } from '../lib/studio-motion'
import { buildBreadcrumbSchema, buildServiceSchema } from '../lib/schemas'
import { useSeo } from '../lib/seo'

const sessions = {
  music: {
    heading: 'Music recording', label: 'Deep Ellum', path: '/music', color: pageColors.linen,
    description: 'Vocal tracking, instrument recording, production and mixing in Deep Ellum, Dallas.',
    body: 'Cut a vocal over your beat, track with your band or bring us a song to mix. A rough phone recording is enough to start planning a session.',
    photo: 'b-room-instruments', detail: 'control-room-night', caption: 'Keys and guitar in the B Room, Deep Ellum.',
    notes: [
      { title: 'Rap vocals', body: 'Cut the lead, then the doubles, harmonies and ad-libs. Bring your instrumental or stems and a reference for the sound.', link: '/services/rap-recording', text: 'Rap vocal sessions' },
      { title: 'R&B vocals', body: 'Bring the harmony you hear under the hook, even if you’ve only sung it into your phone. Mark the places where you want the lead to stand alone.', link: '/services/r-and-b', text: 'R&B sessions' },
      { title: 'Bands & overdubs', body: 'For a band session, tell us who’s playing and which instruments are coming in. For overdubs, bring a rough mix so the engineer can hear what’s there.', link: '/services/band-recording', text: 'Band sessions' },
      { title: 'Mixing & mastering', body: 'For a mix, send the individual tracks. For mastering, send the finished mix. Include a reference and your intended release format.', link: '/services/mixing-mastering', text: 'Mixing and mastering rates' },
    ],
    inquiry: 'Email us your lineup, a rough track if you have one, and the dates you’re looking at.',
    related: { path: '/spoken-word', label: 'Explore spoken-word recording' },
  },
  speech: {
    heading: 'Spoken word', label: 'Deep Ellum', path: '/spoken-word', color: pageColors.biscuit,
    description: 'Narration, voiceover and podcast recording in Dallas. Session inquiries for audiobooks, commercials and voice for film and television.',
    body: 'Record an audiobook, an interview or voiceover for film and TV. If a read has to fit a 30-second spot, send the script and timing before the session.',
    photo: 'vocal-booth-door', detail: 'vocal-booth-red', caption: 'The isolated vocal booth at Legacy Music Group.',
    notes: [
      { title: 'Audiobook narration', body: 'Send a sample chapter, manuscript word count and your publisher’s delivery requirements. Let us know if you need editing or pickups.', link: '/services/audiobooks', text: 'Plan a narration session' },
      { title: 'Voice for film & television', body: 'Documentary narration, commercial reads and voiceover. Share the script, timing and delivery date. If a director needs to listen remotely or the read has to match picture, ask us to confirm the setup.', link: '/services/voiceover', text: 'Voiceover sessions' },
      { title: 'Podcasts & interviews', body: 'Tell us how many people need a mic, how long the episode runs and whether you want it edited.', link: '/services/podcasts', text: 'Dallas podcast studio and rates' },
    ],
    inquiry: 'Email us your script length, preferred dates and delivery deadline.',
    related: { path: '/music', label: 'Explore music recording' },
  },
} as const

export default function Sessions({ type }: { type: keyof typeof sessions }) {
  const s = sessions[type]
  const draft = type === 'music'
    ? studioDraft('Music session in Dallas', ['Songs and instruments: ', 'Preferred dates: ', 'Reference recording: '])
    : studioDraft('Spoken-word session in Dallas', ['Project, script length and voices: ', 'Preferred dates: ', 'Delivery format and deadline: '])
  usePageColor(s.color)
  const root = useRef<HTMLDivElement>(null)
  useStudioScenes(root)
  useSeo({ title: type === 'music' ? 'Music Recording in Dallas' : 'Audiobook & Voiceover Recording in Dallas', description: s.description, path: s.path })
  return <div ref={root} className={`studio-journey session-journey cord-story session-${type}`}>

    <JsonLd id="session-service" data={buildServiceSchema({
      name: type === 'music' ? s.heading : 'Audiobook, voiceover and podcast recording',
      slug: s.path.slice(1), sessionPath: type === 'music' ? '/music' : '/spoken-word', description: s.description,
    })} />
    <JsonLd id="sessions-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: s.heading, path: s.path }])} />
    <section className="session-opening" data-scene-color={s.color}>
      <div className="journey-shell session-title"><p className="journey-eyebrow">{s.label} · Dallas</p><div className="title-imprint session-finger"><h1>{s.heading}</h1><SoundBlocks variant="strip"/></div></div>
      <div className="journey-shell session-opening-grid">
        <figure className="session-hero-photo">
          <StudioPhoto name={s.photo} alt={s.caption} priority sizes="(min-width: 900px) 56vw, 100vw" />
          <figcaption className="print-legend"><span>{s.caption}</span></figcaption>
        </figure>
        <div className="session-lead">
          <p>{s.body}</p>
          <a className="journey-button" href={draft} data-legacy-event="booking_start">Email the studio</a>
          <a className="journey-link session-contents-link" href="#session-services">{type === 'music' ? 'Explore music sessions' : 'Explore voice sessions'}</a>
          <GuideLink session={type === 'music' ? 'song' : 'voice'}/>
          <Link to="/pricing" className="journey-link session-contents-link">Recording + Mixing from $200 for two hours</Link>
          {type === 'music' && <StudioReview review="music"/>}
        </div>
      </div>
    </section>
    <section id="session-services" tabIndex={-1} className="session-services" data-scene-color={pageColors.oat}>
      <div className="journey-shell">
        {s.notes.map(note => (
          <article key={note.title}>
            <h2>{note.title}</h2>
            <div>
              <p>{note.body}</p>
              {'link' in note && <Link className="journey-link" to={note.link}>{note.text}</Link>}
            </div>
          </article>
        ))}
        {type === 'music' && <>
          <article>
            <h2>Writing a song</h2>
            <div>
              <p>Start with a piano and a scratch vocal or build a custom beat around a melody.</p>
              <nav aria-label="Writing sessions" className="flex flex-wrap gap-x-6">
                <Link className="journey-link" to="/services/singer-songwriter">Record a demo</Link>
                <Link className="journey-link" to="/services/music-production">Make a custom beat</Link>
              </nav>
            </div>
          </article>
          <article>
            <h2>Planning a release</h2>
            <div>
              <p>Choosing between singles? Bring the mixes and your release date to a music business consultation.</p>
              <Link className="journey-link" to="/services/artist-development">Artist development</Link>
            </div>
          </article>
        </>}
      </div>
    </section>
    <section className="session-close" data-scene-color={pageColors.linen}><StudioPhoto name={s.detail} alt={type === 'music' ? 'Control Room A console in evening light.' : 'Microphone and recording screen inside the red vocal booth.'} className="session-detail-photo" sizes="100vw" /><div className="journey-shell session-close-copy"><h2>{type === 'music' ? 'Book studio time' : 'Book the booth'}</h2><div className="session-inquiry"><p>{s.inquiry}</p><a className="journey-button" href={draft} data-legacy-event="booking_start">Email the studio</a><Link className="journey-link" to={s.related.path}>{s.related.label}</Link></div></div></section>
  </div>
}
