import { useState, useSyncExternalStore } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AudioLines, BookOpen, Disc3, Drum, Guitar, Headphones, Mail, MicVocal, Podcast, SlidersVertical } from 'lucide-react'
import { alaCarteServices, pricingTiers } from '../lib/data'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'
import '../styles/session-guide.css'

const paths = [
  { id:'song', icon:MicVocal, label:'Record a song', title:'A voice memo is enough.',
    start:'Bring a melody on your phone, a beat or a verse you’ve been working on. Tell us which part you want to hear back first.',
    pro:'Tell us the tempo and key, how many vocal parts you’re tracking and whether you have a stereo beat or individual tracks.',
    ask:'What I have so far', spec:'Tempo, key, backing tracks and vocal parts', link:'/music', more:'Vocal sessions' },
  { id:'band', icon:Guitar, label:'Bring a band', title:'Who’s playing?',
    start:'List everyone coming and what they play. A rehearsal recording helps us hear the arrangement and plan which parts to record together.',
    pro:'Send your input list, amp and drum needs, and which parts you want to track live. Confirm the available space before loading in.',
    ask:'Players and instruments', spec:'Lineup, inputs, amps and live takes', link:'/services/band-recording', more:'Band sessions' },
  { id:'podcast', icon:Podcast, label:'Make a podcast', title:'Start with the conversation.',
    start:'How many people will be talking? Give us a rough episode length and let us know if you want help editing afterward.',
    pro:'Include the number of local and remote voices, microphone needs and whether you want separate tracks or an edited episode. Confirm remote support first.',
    ask:'Topic and episode length', spec:'Episode length, mic needs and delivery format', link:'/services/podcasts', more:'Podcast sessions' },
  { id:'voice', icon:AudioLines, label:'Record voiceover', title:'Bring the script.',
    start:'Send the word count and any time limit. Mark the names that are tricky to pronounce. If the read needs to fit a video, mention that too.',
    pro:'Include the running time, picture reference, direction requirements, delivery format and deadline. Confirm any remote connection before booking.',
    ask:'Word count and time limit', spec:'Timing, picture reference, direction and file specs', link:'/services/voiceover', more:'Voiceover sessions' },
  { id:'book', icon:BookOpen, label:'Narrate a book', title:'Try a page out loud.',
    start:'Pick a page with a little dialogue. Tell us the book’s word count and who will read it. We can use that to plan the first session.',
    pro:'Send the manuscript length, narrator count, chapter breaks and distributor specs. Request separate estimates for editing and pickups.',
    ask:'Word count and narrator', spec:'Word count, chapters, narrators, delivery specs and pickups', link:'/services/audiobooks', more:'Audiobook sessions' },
  { id:'production', icon:Drum, label:'Make a beat', title:'Start with the rhythm.',
    start:'Bring a song you like and the moment that caught your ear. Tell us what you want to keep open for your voice.',
    pro:'Send the tempo, key, arrangement notes and reference tracks. Ask about revisions, stems and usage rights before booking.',
    ask:'A reference and what I like about it', spec:'Tempo, key, structure, stems and intended use', link:'/services/music-production', more:'Custom production' },
  { id:'mix', icon:SlidersVertical, label:'Mix or master', title:'What do you hear?',
    start:'If your voice gets lost under the music, ask about a mix. If the balance feels right and the song is nearly ready to release, ask about mastering.',
    pro:'Tell us the song count, track count, sample rate, bit depth and alternate versions. Ask how to send the files before exporting.',
    ask:'Number of songs and what I’d like to change', spec:'Songs, tracks, sample rate, bit depth and versions', link:'/services/mixing-mastering', more:'Mixing and mastering' },
  { id:'room', icon:Headphones, label:'Rent a room', title:'Bringing an engineer?',
    start:'The room rates are for freelance engineers. If you need someone to record you, ask for Recording + Mixing instead.',
    pro:'Tell us which room you’d like, your DAW and plug-ins, and any routing or monitoring requirements. Confirm gear and access before arriving.',
    ask:'Who will run the session and what we’re bringing', spec:'Room, DAW, plug-ins, routing and monitoring', link:'/gear', more:'Check the gear list' },
  { id:'release', icon:Disc3, label:'Plan a release', title:'Pick one decision.',
    start:'Maybe you’re choosing a first single or working out what you can spend on artwork. Bring a song and the question you want to answer.',
    pro:'Include release dates, available masters, artwork status, budget and the decisions you want to cover in a consultation.',
    ask:'The song and my biggest question', spec:'Release date, masters, artwork, budget and decisions', link:'/services/artist-development', more:'Artist development' },
]

const price=(name:string)=>alaCarteServices.find(s=>s.name===name)?.price
const rates:Record<string,string>={
  room:'Freelance engineers · Room A '+price('Freelance Rate, Room A')+' · Room B '+price('Freelance Rate, Room B'),
  production:'One-on-one beat production · '+price('Custom Production'),
  mix:'Mixing '+price('Mixing')+' · Mastering '+price('Mastering'),
  release:'Music business consultation · '+price('Music Business Consultation'),
}

const subscribe = () => () => {}

export default function SessionGuide() {
  const {search} = useLocation()
  // All direct links initially hydrate the same static /book page.
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false)
  const initial=inBrowser ? new URLSearchParams(search).get('session') : null
  const [choice,setChoice]=useState<string | null>(null)
  const [technical,setTechnical]=useState(false)
  const [people,setPeople]=useState('')
  const [delivery,setDelivery]=useState('')
  const selected=paths.find(p=>p.id===(choice ?? initial)) ?? paths[0]
  const Icon=selected.icon
  const message=['Hi Legacy,','',technical?'I’d like to check availability for a session.':'Could you help me plan a session?', '', 'Project: '+selected.label, (technical?selected.spec:selected.ask)+': ',
    ...(selected.id==='podcast' && people ? ['Voices: '+people] : []),
    ...(selected.id==='podcast' && delivery ? ['Delivery: '+delivery] : []),
    'Preferred dates and times: ', 'Deadline, if any: ', '', 'Could you confirm availability and the total cost?', 'Thanks!'].join('\r\n')
  const href=BOOKING_HANDOFF_URL.split('?')[0]+'?subject='+encodeURIComponent(selected.label+' — Dallas studio inquiry')+'&body='+encodeURIComponent(message)
  return <section className="session-guide" aria-label="Plan a session">
    <div className="guide-selector">
      <h2>What are you working on?</h2>
      <div className="guide-keys" role="group" aria-label="Project type" aria-busy={!inBrowser}>
        {paths.map(({id,label,icon:Symbol})=><button key={id} disabled={!inBrowser} type="button" data-session={id} data-mode={technical?'pro':'first'} aria-pressed={selected.id===id} aria-controls="guide-answer" onClick={()=>setChoice(id)}>
          <Symbol aria-hidden="true" strokeWidth={1.7}/><span>{label}</span>
        </button>)}
      </div>
    </div>
    <div className="guide-sheet">
      <div className="guide-mode" role="group" aria-label="Session guidance">
        <button type="button" disabled={!inBrowser} data-mode="first" data-session={selected.id} aria-pressed={!technical} onClick={()=>setTechnical(false)}>First time</button>
        <button type="button" disabled={!inBrowser} data-mode="pro" data-session={selected.id} aria-pressed={technical} onClick={()=>setTechnical(true)}>Pro details</button>
      </div>
      <div id="guide-answer" aria-live="polite" aria-atomic="true">
        <div key={selected.id+String(technical)} className="guide-note">
          <span><Icon aria-hidden="true" size={21}/>{selected.label}</span>
          <h3>{technical?'What to send':selected.title}</h3>
          <p>{technical?selected.pro:selected.start}</p>
          {selected.id==='podcast' && (
            <fieldset className="episode-options">
              <legend>Optional details for your email</legend>
              <label>Who’s recording?
                <select value={people} onChange={e=>setPeople(e.currentTarget.value)}>
                  <option value="">Still deciding</option>
                  <option>Solo host</option>
                  <option>Two people in the studio</option>
                  <option>Three or more, please confirm capacity</option>
                  <option>Remote guest, please confirm the setup</option>
                </select>
              </label>
              <label>What do you need back?
                <select value={delivery} onChange={e=>setDelivery(e.currentTarget.value)}>
                  <option value="">Still deciding</option>
                  <option>Separate audio tracks</option>
                  <option>A quote for an edited episode</option>
                </select>
              </label>
            </fieldset>
          )}
          <p className="guide-rate">{rates[selected.id] ?? (pricingTiers[0].name+' · '+pricingTiers[0].price+pricingTiers[0].unit)}</p>
          <div className="guide-links"><Link to={selected.link}>{selected.more}</Link><Link to="/pricing">Rates</Link></div>
        </div>
      </div>
      <a className="guide-email" data-legacy-event="booking_start" data-session={selected.id} data-mode={technical?'pro':'first'} href={href}><Mail aria-hidden="true" size={19}/>Email the studio</a>
      <small>Opens a draft you can edit. The studio confirms your time by email.</small>
    </div>
  </section>
}
