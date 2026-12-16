import { GuideLink } from '../components/GuideLink'
import { useRef, useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import StudioPhoto from '../components/StudioPhoto'
import StudioReview from '../components/StudioReview'
import StudioKeys, { type PianoPlayback } from '../components/StudioKeys'
import ControlRoomPhoto from '../components/ControlRoomPhoto'
import JourneyCables from '../components/JourneyCables'
import SoundBlocks from '../components/SoundBlocks'
import RoomPullback, { RoomPhotograph } from '../components/RoomPullback'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'
import { pageColors, usePageColor } from '../lib/page-theme'
import { useStudioScenes } from '../lib/studio-motion'
import { useSeo } from '../lib/seo'

const sessions = [
  { name:'Music', title:'Music recording', copy:'Bring your beat or a rough mix. You can record the lead, doubles and harmonies in the booth.', link:'/music', label:'Explore music recording', photo:'vocal-mic-violet', alt:'A studio microphone in its suspension mount, lit by the violet light of the booth.', caption:'The vocal microphone', listen:'Send a demo if you have one and let us know who’s playing.' },
  { name:'Voice', title:'Narration & voiceover', copy:'Record a chapter, a commercial or a line for a film. Send the script ahead if the read has to fit a time limit.', link:'/spoken-word', label:'Explore voice recording', photo:'vocal-booth-red', alt:'The microphone, pop screen and reading area inside the red-lit recording booth.', caption:'Inside the vocal booth', listen:'Tell us the script length and delivery date. You can attach a sample page.' },
] as const

export default function Home() {
  usePageColor(pageColors.clay)
  useSeo({title:'Dallas Recording Studio in Deep Ellum',description:'Record a band, cut vocals, narrate an audiobook or track voiceover for film and TV at Legacy Music Group in Dallas. Tour the studio and check session rates.',path:'/'})
  const root=useRef<HTMLDivElement>(null)
  const [mode,setMode]=useState(0), session=sessions[mode]
  const [chosen,setChosen]=useState(false)
  const piano=useRef<PianoPlayback>(null)
  const [noteCount,setNoteCount]=useState(0), [listening,setListening]=useState(false)
  const inquiry=chosen?BOOKING_HANDOFF_URL.split('?')[0]+'?subject='+encodeURIComponent(mode===0?'Music recording session':'Narration or voiceover session'):BOOKING_HANDOFF_URL
  function enterTake(e:MouseEvent<HTMLAnchorElement>,index:number){
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    const mic=document.getElementById('at-the-mic')
    if(!mic)return
    e.preventDefault();choose(index)
    if(window.location.hash!=='#at-the-mic')window.location.assign('#at-the-mic')
    else mic.scrollIntoView({block:'start'})
    mic.focus({preventScroll:true})
  }
  function choose(index:number){if(index===1)piano.current?.stop();setMode(index);setChosen(true)}
  useStudioScenes(root)
  return <div className="studio-journey warm-home cord-story recording-walk cable-edition" ref={root}>
    <JourneyCables/>
    <section className="studio-entry" data-beat="enter" data-wire-stop="opening" data-scene-color={pageColors.clay} aria-labelledby="studio-title">
      <div className="studio-entry-spread">
        <div className="studio-entry-copy"><div className="entry-opening"><p className="session-folio">Dallas recording studio</p>
          <h1 id="studio-title">Music and voice in Deep Ellum.</h1>
          <p className="debut-intro">Work out a melody at the B Room piano. Cut vocals or read a script in the booth. Listen back in Control Room A.</p>
          <div className="entrance-links"><a className="warm-button" href={BOOKING_HANDOFF_URL} data-legacy-event="booking_start">Email the studio</a><a className="print-link" href="#b-room">Tour the rooms</a><GuideLink/><Link className="print-link home-rates" to="/pricing">Session rates</Link></div>
          </div>
          <div className="studio-entry-review"><SoundBlocks/><StudioReview review="dallas"/></div>
        </div>
        <figure className="studio-entry-plate"><RoomPhotograph view="entry"/>
          <figcaption><span>Inside Control Room A</span><small>01 / 06</small></figcaption>
        </figure>
      </div>
    </section>
    <section id="b-room" tabIndex={-1} className="warm-arrival story-b-room" data-beat="begin" data-wire-stop="idea" data-scene-color={pageColors.linen}>
      <div className="warm-arrival-stage">
        <div className="warm-arrival-copy">
          <p className="session-folio">02 / 06 <i/> Writing</p>
          <h2 className="b-room-heading">The B Room</h2>
        </div>
        <figure className="warm-arrival-art arrival-sleeve">
          <div className="arrival-room-window"><StudioPhoto name="b-room-entry" alt="Inside the B Room at Legacy, a leather sofa faces the desk, piano and yellow chair." sizes="(min-width: 761px) 57vw, 94vw"/></div>
          <figcaption className="take-caption entrance-caption"><Link className="room-caption-link" to="/studio" aria-label="The B Room · View the studio">The B Room</Link><span className="take-paths" role="group" aria-label="Follow a session through the studio"><a className="print-link" href="/music" onClick={e=>enterTake(e,0)}>Follow a song</a><a className="print-link" href="/spoken-word" onClick={e=>enterTake(e,1)}>Follow a script</a></span></figcaption>
        </figure>
        <div className="arrival-invite">
          <p className="warm-arrival-intro">There’s a piano and a guitar in the B Room. If all you have is a voice memo, bring it.</p>
          <div className="key-space"><StudioKeys playback={piano} onPhrase={setNoteCount} onListening={setListening}/></div>
        </div>
      </div>
      <aside className="wall-study" id="wall-study" aria-labelledby="wall-title"><div className="wall-layout">
        <figure className="wall-shot"><StudioPhoto name="stone-acoustics" alt="Close view of the B Room’s stacked stone wall and a studio monitor." sizes="(min-width:761px) 36vw, 55vw"/><figcaption>B Room · stone wall</figcaption></figure>
        <div className="wall-text"><h3 id="wall-title">Studio acoustics</h3><p>The monitors in the B Room sit against stacked stone. In the booth, ribbed panels surround the mic.</p><Link to="/studio#studio-photos" className="print-link">See the studio photos</Link></div>
        <div className="wall-swatch"><SoundBlocks/></div>
      </div></aside>
    </section>
    <section id="at-the-mic" tabIndex={-1} className="warm-sessions mic-chapter" aria-labelledby="mic-heading" data-beat="record" data-wire-stop="record" data-scene-color={pageColors.plum}>
      <div className="mic-spread">
        <div className="mic-title"><div className="booth-folio"><SoundBlocks variant="mark"/><p className="session-folio">03 / 06 <i/> Tracking</p></div><h2 id="mic-heading">The vocal booth</h2></div>
        <figure className="warm-session-photo">
          <div className="booth-spread"><div className="booth-door"><StudioPhoto name="vocal-booth-door" alt="The open sliding door, red acoustic panels and microphone inside the vocal booth." sizes="(min-width:761px) 40vw, 70vw"/></div><div className="mic-window"><StudioPhoto key={session.photo} name={session.photo} alt={session.alt} sizes="(min-width:761px) 21vw, 34vw"/></div></div>
          <figcaption className="take-caption"><span>{session.caption}</span><Link className="print-link" to="/spoken-word">Visit the vocal booth</Link></figcaption>
        </figure>
        <div className="mic-controls">
          <div className="warm-session-selector">
            <div className="route-switch" data-mode={mode===0?"music":"voice"}><span className="switch-rule" aria-hidden="true"><i/></span><input type="range" min="0" max="1" step="1" value={mode} aria-label="Choose a music or voice session" aria-valuetext={session.name} onChange={e=>choose(Number(e.target.value))}/></div>
            <div className="warm-session-options">{sessions.map((s,n)=><button type="button" key={s.name} aria-pressed={mode===n} onClick={()=>choose(n)}>{s.name}</button>)}</div>
          </div>
          <div className="warm-session-copy" aria-live="polite"><h3>{session.title}</h3><p>{session.copy}</p><Link className="print-link" to={session.link}>{session.label}</Link></div>
          <Link className="print-link show-interview" to="/services/podcasts">Record a podcast in Dallas</Link>
          <noscript><p><Link className="print-link" to="/spoken-word">Narration and voiceover sessions</Link></p></noscript>
        </div>
      </div>
    </section>
    <section id="studio-lounge" tabIndex={-1} className="glass-chapter" data-beat="lounge" data-wire-stop="glass" data-scene-color={pageColors.sage} aria-labelledby="glass-title">
      <div className="glass-spread"><figure className="glass-image"><StudioPhoto name="lounge-wide" alt="Black leather sofas around a low white table in the studio lounge." sizes="(max-width:760px) 88vw, 50vw"/><figcaption>The studio lounge</figcaption></figure>
        <div className="glass-copy"><p className="session-folio">04 / 06 <i/> Between takes</p><h2 id="glass-title">The lounge</h2>
        <StudioReview review="lounge"/>
        <SoundBlocks variant="strip"/></div>
      </div>
    </section>
    <ControlRoomPhoto path={chosen?(mode===0?'music':'voice'):undefined}/>
    <RoomPullback after={<div id="session-inquiry" className="warm-close listen-chapter exit-chapter" data-wire-stop="inquire" data-scene-color={pageColors.clay}>
      <div className="warm-close-copy">
        <h2>Book a session</h2>
        {noteCount>0&&(!chosen||mode===0)&&<button className="phrase-replay print-link" type="button" onClick={()=>listening?piano.current?.stop():piano.current?.replay()} onKeyDown={e=>{if(e.key==='Escape')piano.current?.stop()}}>{listening?'Stop playback':'Play back my notes'}</button>}
        <p>{chosen?session.listen:'Email us what you’re recording and which dates work for you. We’ll check the calendar.'}</p>
        {chosen&&<p className="listen-dates">Include the dates you have in mind.</p>}
        <div className="booking-terminal"><a className="warm-button" data-session={chosen ? (mode === 0 ? 'song' : 'voice') : undefined} href={inquiry} data-legacy-event="booking_start">{chosen?(mode===0?'Email about a music session':'Email about a voice session'):'Email the studio'}</a></div>
        <a className="warm-email" href={BOOKING_HANDOFF_URL}>mz@legacymusicgroup.com</a>
        <StudioReview review="booking"/>
        <Link className="print-link all-reviews" to="/reviews">More studio reviews</Link>
      </div>
      <div className="exit-plate" aria-hidden="true"><span>STUDIO OUT</span><small>L &nbsp; / &nbsp; R</small><div className="exit-jack"><i/><i/></div></div>
    </div>}/>
  </div>
}
