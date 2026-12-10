import { useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import JsonLd from '../components/JsonLd'
import StudioPhoto from '../components/StudioPhoto'
import AnalogDeck from '../components/AnalogDeck'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'
import { pageColors, usePageColor } from '../lib/page-theme'
import { useStudioScenes } from '../lib/studio-motion'
import { organizationSchema, localBusinessSchema, websiteSchema } from '../lib/schemas'
import { useSeo } from '../lib/seo'

const sessions=[
 {name:'Music',title:'Stay with the song.',copy:'A melody on your phone. A verse you keep rewriting. A band ready to make a record. Bring the idea into the studio and give it your full attention.',services:'Recording · Production · Mixing · Mastering',link:'/music',label:'Explore music recording',photo:'b-room-instruments' as const,alt:'Piano, guitar and a studio monitor in Legacy’s B Room.'},
 {name:'Voice',title:'Let the story speak.',copy:'The book you’ve written. The conversation worth recording. The character waiting to be heard. Give every word its place, with recording support from the first read.',services:'Audiobooks · Podcasts · Voiceover · Film & television',link:'/spoken-word',label:'Explore voice recording',photo:'vocal-mic-portrait' as const,alt:'Microphone and pop filter inside Legacy’s isolated recording booth.'},
]
export default function Home(){
 usePageColor()
 useSeo({title:'Recording Studio in Deep Ellum, Dallas',description:'Music recording, production, mixing and spoken-word sessions at Legacy Music Group in Deep Ellum, Dallas. Email the studio for availability.',path:'/'})
 const root=useRef<HTMLDivElement>(null),[mode,setMode]=useState(0),session=sessions[mode]
 useStudioScenes(root)
 return <div className="studio-journey film-home" ref={root}>
  <JsonLd id="home-organization" data={organizationSchema}/><JsonLd id="home-localbusiness" data={localBusinessSchema}/><JsonLd id="home-website" data={websiteSchema}/>
  <section className="film-hero" data-scene-color={pageColors.ink}>
   <div className="film-hero-stage">
    <div className="film-hero-atmosphere"><StudioPhoto name="control-room-night" alt="" priority sizes="100vw"/></div>
    <div className="film-hero-copy"><p className="film-eyebrow">Recording studio · Deep Ellum, Dallas</p><h1>For the love<br />of <span>sound.</span></h1><p className="film-hero-intro">Music, stories and voices.<br />Make something that’s yours.</p><a className="film-button" href={BOOKING_HANDOFF_URL} data-legacy-event="booking_start">Email the studio</a></div>
    <div className="film-record"><AnalogDeck/></div>
    <div className="film-hero-caption"><span>Recording · Production · Mixing</span><span>Legacy Music Group / Dallas, Texas</span></div>
   </div>
  </section>
  <section className="film-invitation" data-scene-color={pageColors.ink2}>
   <div className="film-intro"><p className="film-eyebrow">A place to make it real</p><h2>The idea is yours.<br /><span>The possibilities, open.</span></h2><p>Try the harmony. Read the line again. Take it somewhere unexpected. Legacy brings recording, production and mixing together in a working studio on Main Street.</p></div>
   <figure className="film-room-wide"><StudioPhoto name="control-room-day" alt="Sunlight across the console, wood floor and seating in Legacy’s Control Room A." sizes="100vw"/><figcaption><span>Inside Legacy Music Group</span><span>2815 Main Street · Deep Ellum</span></figcaption></figure>
  </section>
  <section className="film-sessions" data-scene-color={mode===0?pageColors.ink2:pageColors.red} style={{backgroundColor:mode===0?pageColors.ink2:pageColors.red}}>
   <div className="film-session-heading"><p className="film-eyebrow">Music & spoken word</p><p>Follow what you’re making.</p></div>
   <div className="film-session-layout">
    <figure className="film-session-photo" key={session.photo}><StudioPhoto name={session.photo} alt={session.alt} eager sizes="(min-width:900px) 52vw, 100vw"/></figure>
    <div className="film-session-copy"><div className="film-selector">
     <div className="film-control"><div className="film-dial-ticks" aria-hidden="true">{Array.from({length:29},(_,n)=><i key={n} style={{transform:`rotate(${-112+n*8}deg)`} as CSSProperties}/>)}</div><div className="film-dial" style={{transform:`rotate(${mode===0?-45:45}deg)`}} aria-hidden="true"><span/></div><input type="range" min="0" max="1" step="1" value={mode} aria-label="Choose a music or voice session" aria-valuetext={session.name} onChange={e=>setMode(Number(e.target.value))}/></div>
     <div className="film-session-options">{sessions.map((s,n)=><button key={s.name} type="button" aria-pressed={mode===n} onClick={()=>setMode(n)}>{s.name}</button>)}</div>
    </div><div aria-live="polite"><p className="film-eyebrow">{session.name} sessions</p><h2>{session.title}</h2><p>{session.copy}</p><p className="film-services-line">{session.services}</p><Link className="film-link" to={session.link}>{session.label}</Link></div></div>
   </div>
  </section>
  <section className="film-studio" data-scene-color={pageColors.violet}>
   <div className="film-studio-title"><p className="film-eyebrow">Room to create</p><h2>Settle in.<br /><span>Stay a little.</span></h2><p>Instruments within reach. A booth for your next take. Space to sit back and listen. Find your pace in the heart of Deep Ellum.</p></div>
   <div className="film-studio-spread"><figure className="film-studio-main"><StudioPhoto name="b-room-wide" alt="The B Room at Legacy, with instruments, stone walls, leather seating and a production desk." sizes="(min-width:900px) 72vw, 100vw"/></figure><figure className="film-studio-detail"><StudioPhoto name="headphones" alt="Headphones and red acoustic treatment in Legacy’s recording booth." sizes="(min-width:900px) 28vw, 52vw"/></figure></div>
   <div className="film-studio-links"><Link className="film-link" to="/studio">Inside the studio</Link><Link className="film-link" to="/gear">Explore the equipment</Link><Link className="film-link" to="/pricing">Session rates</Link></div>
  </section>
  <section className="film-close" data-scene-color={pageColors.ink}>
   <div className="film-close-copy"><p className="film-eyebrow">Your next session</p><h2>What will<br /><span>you make?</span></h2><p>Tell us about the project and a few dates.<br />We’ll help you plan the session.</p><a className="film-button" href={BOOKING_HANDOFF_URL} data-legacy-event="booking_start">Email the studio</a><a className="film-email" href={BOOKING_HANDOFF_URL}>mz@legacymusicgroup.com</a></div><StudioPhoto name="vocal-mic-violet" className="film-close-photo" alt="A studio microphone in its shock mount under violet studio light." sizes="(min-width:900px) 55vw, 100vw"/>
  </section>
 </div>
}
