import { useEffect, useRef, type ReactNode } from 'react'
import { onMotionChange, reducedMotion } from '../lib/motion'
import { pageColors } from '../lib/page-theme'

/** Straight resizes of Legacy’s original photographs. Flat paper masks open around the photograph,
 * without enlarging or moving it. */
const rooms = {
  entry: {
    file:'control-room-entry', widths:[480,780,1200,1600,1920],width:1920,height:1080,
    alt:'Inside Control Room A, the mixing console faces the studio screens and booth window. Daylight enters from the left.',
  },
  wide: {
    file:'control-room-wide',widths:[640,960,1440,2048],width:2048,height:1365,
    alt:'Control Room A from the back: a sofa beneath the windows, sunlight across the floor, and the console and monitors on the right.',
  },
} as const

export function RoomPhotograph({view,detail=false}:{view:keyof typeof rooms;detail?:boolean}){
  const photo=rooms[view],isEntry=view==='entry',path='/images/property/'+photo.file+'-'
  return <div className={'room-frame'+(detail?' room-frame--detail':'')} data-room-view={view}>
    <div className="room-camera"><img src={path+(isEntry?'1200':'1440')+'.webp'} srcSet={photo.widths.map(w=>path+w+'.webp '+w+'w').join(', ')}
      sizes={isEntry?'(min-width:1500px) 875px, (min-width:761px) 60vw, 94vw':'(min-width:1200px) 1050px, (max-width:760px) 98vw, 88vw'}
      width={photo.width} height={photo.height} loading={isEntry?'eager':'lazy'} fetchPriority={isEntry?'high':undefined} decoding="async"
      alt={detail?'Detail of the mixing desk in Control Room A.':photo.alt}/></div>{!isEntry&&<div className="print-mats" aria-hidden="true"><i/><i/><i/><i/></div>}
  </div>
}

export default function RoomPullback({after}:{after:ReactNode}){
  const track=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const node=track.current;if(!node)return
    const frame=node.querySelector<HTMLElement>('.playback-view');if(!frame)return
    const connection=(navigator as Navigator&{connection?:EventTarget&{saveData?:boolean}}).connection
    let raf=0,active=true,moving=false
    function paint(){
      raf=0;if(!moving||!node||!frame)return
      const fig=node.getBoundingClientRect(),stage=frame.getBoundingClientRect(),pin=parseFloat(getComputedStyle(frame).top)||0
      const p=Math.max(0,Math.min(1,(pin-fig.top)/Math.max(1,fig.height-stage.height)))
      const t=Math.max(0,Math.min(1,(p-.08)/.70)),smooth=t*t*(3-2*t)
      node.style.setProperty('--paper-cover',String(1-smooth))
      node.style.setProperty('--close-caption',String(Math.max(0,1-t*2.4)))
      node.style.setProperty('--wide-caption',String(Math.max(0,Math.min(1,(t-.35)*2.8))))
      node.dataset.framing=p<.12?'desk':p>=.8?'room':'pullback'
    }
    function schedule(){if(!raf&&moving&&active)raf=requestAnimationFrame(paint)}
    function sync(){
      if(!node)return
      moving=!reducedMotion()&&!connection?.saveData
      node.dataset.camera=moving?'scroll':'prints'
      if(moving){paint();return}
      node.dataset.framing='both';for(const prop of ['--paper-cover','--close-caption','--wide-caption'])node.style.removeProperty(prop)
      cancelAnimationFrame(raf);raf=0
    }
    sync();const off=onMotionChange(sync)
    const observer='IntersectionObserver' in window?new IntersectionObserver(([e])=>{active=e.isIntersecting;if(active)schedule()},{rootMargin:'40% 0px'}):null
    observer?.observe(node);window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);connection?.addEventListener?.('change',sync)
    return()=>{off();observer?.disconnect();cancelAnimationFrame(raf);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);connection?.removeEventListener?.('change',sync)}
  },[])
  return <section id="listen-back" aria-labelledby="playback-title">
    <div className="playback-track" ref={track} data-camera="prints" data-beat="room" data-wire-stop="playback" data-scene-color={pageColors.walnut}>
      <div className="playback-view"><div className="playback-layout">
        <div className="playback-head"><p className="session-folio">06 / 06 <i/> Playback</p><h2 id="playback-title">Control Room A</h2></div>
        <figure className="playback-frame">
          <div className="still-first"><RoomPhotograph view="wide" detail/><span>The mixing desk</span></div>
          <RoomPhotograph view="wide"/>
          <figcaption><span className="listen-caption-close" aria-hidden="true">The mixing desk</span><span className="listen-caption-wide" aria-hidden="true">The view from the back of the studio</span><small>Control Room A · Legacy Music Group, Dallas</small></figcaption>
        </figure>
      </div></div>
    </div>
    {after}
  </section>
}
