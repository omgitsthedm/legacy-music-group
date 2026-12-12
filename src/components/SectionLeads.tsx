import {useEffect,useRef} from 'react'
import { Link } from 'react-router-dom'
import SoundBlocks from './SoundBlocks'
import CablePlug from './CablePlug'

const fallback='M 9 0 V 975 Q 9 991 25 991 H 72'
/** Pages that support the tour get two ink lines around the editorial gutter.
 * Cross between chapters only when both sides have clear space. Reading and
 * booking pages keep the leads entirely in the margin. */
export function SectionLeads({route}:{route:string}){
  const ref=useRef<SVGSVGElement>(null)
  useEffect(()=>{
    const n=ref.current,root=n?.parentElement;if(!n||!root)return
    const paths=Array.from(n.querySelectorAll<SVGPathElement>('path[data-track]'))
    let raf=0
    function layout(){
      raf=0;if(!n||!root)return
      const bounds=root.getBoundingClientRect(),w=bounds.width,h=bounds.height
      if(w<2||h<2)return
      n.setAttribute('viewBox',`0 0 ${w} ${h}`)
      const wide=w>=760,rail=wide?Math.min(29,w*.019):w<350?3.5:5,span=wide?8:4.5
      // Only the long creative pages have the blank interval needed to change sides.
      const boundaries=wide&&['/music','/spoken-word','/studio'].includes(route)
        ?Array.from(root.querySelectorAll<HTMLElement>('.session-services,.rooms-notes')).flatMap(el=>{
          const y=el.getBoundingClientRect().top-bounds.top
          const collision=Array.from(root.querySelectorAll('h1,h2,h3,p,li,button,a,figcaption,img')).some(item=>{
            const r=item.getBoundingClientRect();return r.width>0&&r.height>0&&r.left<w-rail&&r.right>rail&&r.top-bounds.top<y+22&&r.bottom-bounds.top>y-22})
          return !collision&&y>200&&y<h-180?[y]:[]
        }):[]
      const ends=root.querySelector('.room-return .return-port')?.getBoundingClientRect()
      paths.forEach((p,i)=>{
        const left=rail+span*i,right=w-rail-span+span*i,rad=wide?22:13
        let x=left,side=1,d=`M ${x} 0`
        for(const yy of boundaries){const y=yy+(side>0?1:-1)*(.5-i)*span,target=side>0?right:left; d+=` V ${y-rad} Q ${x} ${y} ${x+side*rad} ${y} H ${target-side*rad} Q ${target} ${y} ${target} ${y+rad}`;x=target;side*=-1}
        if(ends){const ey=ends.top-bounds.top+ends.height*(i?.33:.67),ex=ends.left-bounds.left+ends.width*.5
          // Keep the terminal inside its empty full-width band, above its link and swatch.
          const dir=ex>x?1:-1;d+=` V ${ey-rad} Q ${x} ${ey} ${x+dir*rad} ${ey} H ${ex}`
        }else d+=` V ${h}`
        p.setAttribute('d',d)
      })
      root.dataset.cordEnd=boundaries.length%2?'right':'left';n.dataset.measured='true'
    }
    const queue=()=>{if(!raf)raf=requestAnimationFrame(layout)}
    layout();const obs=typeof ResizeObserver!=='undefined'?new ResizeObserver(queue):null;obs?.observe(root)
    for(const element of root.querySelectorAll('section,.room-return'))obs?.observe(element)
    window.addEventListener('resize',queue);return()=>{obs?.disconnect();window.removeEventListener('resize',queue);cancelAnimationFrame(raf)}
  },[route])
  return <svg ref={ref} className="section-leads" aria-hidden="true" focusable="false" viewBox="0 0 1000 1000" preserveAspectRatio="none">
    <path className="lead-a" data-track="a" d={fallback}/><path className="lead-b" data-track="b" d="M16 0V969Q16 984 32 984H72"/>
  </svg>
}

export function RoomReturn({route}:{route:string}){
  const [where,link]=/spoken-word|voiceover|podcast|audiobook/.test(route)?['The vocal booth','/#at-the-mic']:
    /music|services\/rap|services\/r-and-b|artist-development/.test(route)?['The B Room','/#b-room']:
    /contact|policies|privacy|terms|events/.test(route)?['The studio lounge','/#studio-lounge']:['Control Room A','/#listen-back']
  return <aside className="room-return" aria-label="Studio tour"><div className="return-port" aria-hidden="true"><svg viewBox="0 0 62 22" focusable="false"><g transform="translate(30 15) scale(.55)"><CablePlug/></g><g transform="translate(30 7) scale(.55)"><CablePlug/></g></svg></div><div className="return-inner">
    <div><span className="return-index">Studio tour</span><Link to={link}>{where}</Link></div><SoundBlocks variant="strip"/>
  </div></aside>
}
