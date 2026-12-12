import {useEffect,useRef} from 'react'
import {onMotionChange,reducedMotion} from '../lib/motion'
import CablePlug from './CablePlug'

/** A flat patchbay diagram. The lead and socket share a plane and stay silent. */
export default function StudioCord(){
  const ref=useRef<SVGSVGElement>(null)
  useEffect(()=>{
    const n=ref.current;if(!n)return
    const lead=n.querySelector('.bay-lead'),plug=n.querySelector('.bay-plug')
    const con=(navigator as Navigator&{connection?:EventTarget&{saveData?:boolean}}).connection
    let raf=0,visible=true,still=false
    function paint(){
      raf=0;if(!n||!visible&&!still)return
      const r=n.getBoundingClientRect(),h=document.documentElement.clientHeight
      const t=still?1:Math.max(0,Math.min(1,(h*.83-r.top-r.height*.5)/(h*.49)))
      const k=t*t*(3-2*t), y=67+(1-k)*28, x=345+(1-k)*15
      lead?.setAttribute('d',`M 84 59 V 92 C 84 131 159 138 218 117 S ${x+9} 138 ${x} ${y}`)
      plug?.setAttribute('transform',`translate(${x} ${y}) rotate(-90) scale(.84)`)
      n.dataset.pose=String(Math.round(t*12))
    }
    const update=()=>{if(!raf&&(visible||still))raf=requestAnimationFrame(paint)}
    const sync=()=>{still=reducedMotion()||!!con?.saveData;n.dataset.motion=still?'still':'scroll';paint()}
    const io='IntersectionObserver' in window?new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)update()},{rootMargin:'15%'}):null
    io?.observe(n);const off=onMotionChange(sync);sync();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);con?.addEventListener?.('change',sync)
    return()=>{off();io?.disconnect();cancelAnimationFrame(raf);window.removeEventListener('scroll',update);window.removeEventListener('resize',update);con?.removeEventListener?.('change',sync)}
  },[])
  return <svg ref={ref} viewBox="0 0 440 148" className="patch-art bay-print" aria-hidden="true" focusable="false" data-pose="12">
    <g fill="currentColor" fontFamily="inherit" fontSize="15" letterSpacing="2"><text x="16" y="23">SEND</text><text x="300" y="23">RETURN</text></g>
    <path d="M16 34H423" stroke="currentColor" opacity=".5"/>
    {[84,125,166,207,263,304,345,386].map((x,i)=><circle key={x} cx={x} cy="46" r={i===0||i===6?6:3} fill="none" stroke="currentColor" strokeWidth="2"/>)}
    <path className="bay-lead" d="M84 59V92C84 131 159 138 218 117S354 138 345 67" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
    <g transform="translate(84 69) rotate(-90) scale(.84)"><CablePlug/></g><g className="bay-plug" transform="translate(345 67) rotate(-90) scale(.84)"><CablePlug/></g>
  </svg>
}
