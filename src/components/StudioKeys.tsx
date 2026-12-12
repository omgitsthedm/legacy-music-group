import { useCallback, useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore, type Ref } from 'react'

// A tiny original electronic piano. No samples, microphone, service or autoplay.
const keys = [
  {name:'C',hz:261.63},{name:'C sharp',hz:277.18,at:20},{name:'D',hz:293.66},
  {name:'D sharp',hz:311.13,at:40},{name:'E',hz:329.63},{name:'F',hz:349.23},
  {name:'F sharp',hz:369.99,at:80},{name:'G',hz:392.00},
]
type Voice={osc:OscillatorNode[];hz:number}
// Audio capabilities stay constant for this page. The server has no instrument.
const subscribeToAudioSupport=()=>()=>{}
const supportsAudio=()=>typeof window!=='undefined'&&typeof window.AudioContext==='function'
const noServerAudio=()=>false
export type PianoPlayback={replay:()=>void;stop:()=>void}
export default function StudioKeys({playback,onPhrase,onListening}:{playback:Ref<PianoPlayback>;onPhrase:(length:number)=>void;onListening:(value:boolean)=>void}){
  // Only synthetic pitches played on this page. No microphone, storage or network.
  const phrase=useRef<{hz:number;at:number}[]>([]), timers=useRef<ReturnType<typeof setTimeout>[]>([])
  const replaying=useRef(false)
  const clearReplay=useCallback(()=>{for(const t of timers.current)clearTimeout(t);timers.current=[];if(replaying.current){replaying.current=false;if(alive.current)onListening(false)}},[onListening])
  const instrument=useRef<HTMLDivElement>(null)
  const ctx=useRef<AudioContext|null>(null), sounding=useRef(new Set<Voice>()), alive=useRef(false)
  const available=useSyncExternalStore(subscribeToAudioSupport,supportsAudio,noServerAudio)
  const [error,setError]=useState(false)
  const stop=useCallback(()=>{clearReplay();for(const v of sounding.current){for(const o of v.osc){try{o.stop()}catch{/* already stopped */}}}sounding.current.clear()},[clearReplay])
  useEffect(()=>{
    alive.current=true
    const silence=()=>{if(document.hidden)stop()}
    document.addEventListener('visibilitychange',silence)
    return()=>{alive.current=false;document.removeEventListener('visibilitychange',silence);stop();const c=ctx.current;ctx.current=null;if(c&&c.state!=='closed')void c.close().catch(()=>{})}
  },[stop])
  const play=async(hz:number,remember=true)=>{
    if(document.hidden||!alive.current)return
    if(remember)clearReplay()
    try{
      const c=ctx.current??(ctx.current=new AudioContext())
      if(c.state!=='running')await c.resume()
      if(!alive.current||document.hidden||c!==ctx.current||c.state!=='running')return
      const active=sounding.current
      if(active.size>=6){const oldest=active.values().next().value;if(oldest){for(const o of oldest.osc)o.stop();active.delete(oldest)}}
      const now=c.currentTime, voice:Voice={osc:[],hz}
      // A round fundamental and a short, softer tine. All nodes disconnect on decay.
      for(const [ratio,level,decay] of [[1,.115,1.28],[2.003,.040,.70],[3.97,.022,.27]]){
        const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=hz*ratio
        g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(level,now+.012)
        g.gain.exponentialRampToValueAtTime(.0001,now+decay)
        o.connect(g);g.connect(c.destination);voice.osc.push(o)
        o.onended=()=>{o.disconnect();g.disconnect();if(o===voice.osc[0]){
          active.delete(voice)
          if(instrument.current){
            instrument.current.toggleAttribute('data-ringing',active.size>0)
            if(![...active].some(v=>v.hz===hz))instrument.current.querySelector(`[data-hz="${hz}"]`)?.removeAttribute('data-note-on')
          }
        }}
        o.start(now);o.stop(now+decay+.025)
      }
      if(remember){
        phrase.current=[...phrase.current.slice(-7),{hz,at:performance.now()}]
        onPhrase(phrase.current.length)
      }
      active.add(voice);instrument.current?.setAttribute('data-ringing','')
      instrument.current?.querySelector(`[data-hz="${hz}"]`)?.setAttribute('data-note-on','');setError(false)
    }catch{if(alive.current)setError(true)}
  }
  useImperativeHandle(playback,()=>({replay(){
    if(!alive.current||document.hidden||!phrase.current.length)return
    stop()
    const notes=phrase.current.slice();let delay=0
    replaying.current=true;onListening(true)
    void play(notes[0].hz,false)
    for(let i=1;i<notes.length;i++){
      delay+=Math.min(1200,Math.max(70,notes[i].at-notes[i-1].at))
      timers.current.push(setTimeout(()=>{void play(notes[i].hz,false)},delay))
    }
    timers.current.push(setTimeout(clearReplay,delay+1350))
  },stop}))
  return available ? <div ref={instrument} className="studio-keys" role="group" aria-label="Play the studio keys" onKeyDown={e=>{if(e.key==='Escape')stop()}}>
    <span className="keys-legend">Play a note<span aria-hidden="true" className="key-lamp"/></span>
    <div className="keybed">{keys.map(k=><button type="button" key={k.name} data-hz={k.hz} className={k.at?'key-sharp':'key-natural'}
      style={k.at?{left:k.at+'%'}:undefined} aria-label={'Play '+k.name} onClick={()=>{void play(k.hz)}} onKeyDown={e=>{if(e.repeat)e.preventDefault()}}><span aria-hidden="true"/></button>)}</div>
    {error&&<small role="status">Sound is unavailable in this browser.</small>}
  </div>:null
}
