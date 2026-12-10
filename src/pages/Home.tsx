import { useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import JsonLd from '../components/JsonLd'
import StudioPhoto from '../components/StudioPhoto'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'
import { pageColors, usePageColor } from '../lib/page-theme'
import { useStudioScenes, useWarmArrival } from '../lib/studio-motion'
import { organizationSchema, localBusinessSchema, websiteSchema } from '../lib/schemas'
import { useSeo } from '../lib/seo'

const sessions = [
  { name: 'Music', title: 'Stay with the song.', copy: 'A melody on your phone. A verse you keep rewriting. A band ready to make a record. Bring the idea, and give it room to grow.', services: 'Recording · Production · Mixing · Mastering', link: '/music', label: 'Explore music recording', photo: 'b-room-instruments' as const, alt: 'Piano, guitar and a studio monitor in Legacy’s B Room.' },
  { name: 'Voice', title: 'Let the story speak.', copy: 'The book you’ve written. A conversation worth keeping. The character only you can bring to life. Settle in, take a breath, and make every word count.', services: 'Audiobooks · Podcasts · Voiceover · Film & television', link: '/spoken-word', label: 'Explore voice recording', photo: 'vocal-mic-portrait' as const, alt: 'Microphone and pop filter inside Legacy’s recording booth.' },
]

export default function Home() {
  usePageColor(pageColors.linen)
  useSeo({ title: 'Recording Studio in Deep Ellum, Dallas', description: 'Music, stories and voices. Recording, production, mixing and spoken-word sessions at Legacy Music Group in Deep Ellum, Dallas. Email the studio for availability.', path: '/' })
  const root = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState(0)
  const session = sessions[mode]
  useStudioScenes(root)
  useWarmArrival(root)

  return <div className="studio-journey warm-home" ref={root}>
    <JsonLd id="home-organization" data={organizationSchema} />
    <JsonLd id="home-localbusiness" data={localBusinessSchema} />
    <JsonLd id="home-website" data={websiteSchema} />
    <section className="warm-arrival" data-scene-color={pageColors.linen}>
      <div className="warm-arrival-stage">
        <div className="warm-arrival-copy">
          <p className="warm-eyebrow"><span className="warm-dot" /> Recording studio · Deep Ellum, Dallas</p>
          <h1>For the love<br />of <span>sound.</span></h1>
          <p className="warm-arrival-intro">Songs. Stories. First takes.<br />There’s room for yours.</p>
          <a className="warm-button" href={BOOKING_HANDOFF_URL} data-legacy-event="booking_start">Email the studio</a>
          <p className="warm-arrival-note">Music & spoken word / Dallas, Texas</p>
        </div>
        <div className="warm-arrival-art">
          <figure className="warm-arrival-room"><StudioPhoto name="control-room-day" alt="Sunlight across the mixing console, wood floor and seating at Legacy Music Group." priority sizes="(min-width:900px) 55vw, 100vw" /><figcaption>Somewhere to make it real.</figcaption></figure>
          <figure className="warm-arrival-detail"><StudioPhoto name="vocal-mic-portrait" alt="The microphone and pop filter inside Legacy’s booth." eager sizes="(min-width:900px) 17vw, 36vw" /></figure>
          <div className="warm-photo-caption"><span>Legacy Music Group</span><span>2815 Main Street</span></div>
        </div>
        <div className="warm-grille-rail" aria-hidden="true"><span /><span /><span /></div>
      </div>
    </section>
    <section className="warm-welcome" data-scene-color={pageColors.oat}>
      <div className="warm-welcome-copy"><p className="warm-eyebrow">A good place to begin</p><h2>Bring an idea.<br /><span>Make yourself at home.</span></h2><p>Try the harmony. Read the line again. Take it somewhere unexpected. A working studio, instruments within reach, and the time to hear what happens next.</p><Link className="warm-link" to="/studio">Come inside</Link></div>
      <figure className="warm-welcome-photo"><StudioPhoto name="b-room-wide" alt="The B Room’s piano, production desk, stone walls and leather seating." sizes="(min-width:900px) 66vw, 100vw" /><figcaption>The B Room, Deep Ellum.</figcaption></figure>
    </section>
    <section className="warm-sessions" data-scene-color={pageColors.sage}>
      <div className="warm-section-title"><div><p className="warm-eyebrow">Follow your idea</p><h2>Make it<br /><span>your own.</span></h2></div><p>A song that needs finishing.<br />A story that needs telling.<br />Find your way into the studio.</p></div>
      <div className="warm-console">
        <div className="warm-console-panel">
          <div className="warm-console-label"><span>Legacy / sessions</span><span className="warm-dot" /></div>
          <div className="warm-session-selector">
            <div className="warm-control"><div className="warm-dial-ticks" aria-hidden="true">{Array.from({ length: 29 }, (_, n) => <i key={n} style={{ transform: `rotate(${-112 + n * 8}deg)` } as CSSProperties} />)}</div><div className="warm-dial" style={{ transform: `rotate(${mode === 0 ? -45 : 45}deg)` }} aria-hidden="true"><span /></div><input type="range" min="0" max="1" step="1" value={mode} aria-label="Choose a music or voice session" aria-valuetext={session.name} onChange={e => setMode(Number(e.target.value))} /></div>
            <div className="warm-session-options">{sessions.map((s, n) => <button key={s.name} type="button" aria-pressed={mode === n} onClick={() => setMode(n)}>{s.name}</button>)}</div>
          </div>
          <div className="warm-session-copy" aria-live="polite"><p className="warm-eyebrow">{session.name} sessions</p><h3>{session.title}</h3><p>{session.copy}</p><p className="warm-service-line">{session.services}</p><Link className="warm-link" to={session.link}>{session.label}</Link></div>
          <div className="warm-panel-vents" aria-hidden="true" />
        </div>
        <figure className="warm-session-photo" key={session.photo}><StudioPhoto name={session.photo} alt={session.alt} eager sizes="(min-width:900px) 52vw, 100vw" /></figure>
      </div>
    </section>
    <section className="warm-details" data-scene-color={pageColors.linen}>
      <div className="warm-details-heading"><p className="warm-eyebrow">Stay a little</p><h2>Find your<br /><span>headspace.</span></h2><p>In the booth. At the keys.<br />Listening back between takes.<br />This is time for what you’re making.</p></div>
      <div className="warm-details-spread"><figure className="warm-listening-photo"><StudioPhoto name="headphones" alt="Studio headphones beside red acoustic treatment in the vocal booth." sizes="(min-width:900px) 35vw, 70vw" /><figcaption>Between takes.</figcaption></figure><figure className="warm-room-photo"><StudioPhoto name="b-room-instruments" alt="The piano, guitar and studio monitor at Legacy." sizes="(min-width:900px) 55vw, 100vw" /><figcaption>A few instruments. Plenty of possibilities.</figcaption></figure></div>
      <div className="warm-details-links"><Link className="warm-link" to="/studio">Look around the studio</Link><Link className="warm-link" to="/gear">Explore the equipment</Link><Link className="warm-link" to="/pricing">Session rates</Link></div>
    </section>
    <section className="warm-close" data-scene-color={pageColors.clay}>
      <div className="warm-close-copy"><p className="warm-eyebrow">Your next session</p><h2>Let’s hear it.</h2><p>Send a little about the project and a few dates.<br />We’ll help you plan the session.</p><a className="warm-button" href={BOOKING_HANDOFF_URL} data-legacy-event="booking_start">Email the studio</a><a className="warm-email" href={BOOKING_HANDOFF_URL}>mz@legacymusicgroup.com</a></div><div className="warm-close-grille" aria-hidden="true"><span>Legacy</span><i /></div>
    </section>
  </div>
}
