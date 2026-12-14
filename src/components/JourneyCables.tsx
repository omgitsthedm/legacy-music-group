import {useEffect,useRef} from 'react'
import {onMotionChange,reducedMotion} from '../lib/motion'
import CablePlug from './CablePlug'

/** Two flat ink paths share one continuous drawing. Anchor heights are measured
 * only on reflow; native scrolling moves the drawing along with the printed page. */
const fallback='M 860 -20 C 840 150 978 160 968 320 S 970 595 843 625 C 510 696 75 610 32 790 S 30 1290 123 1350 C 375 1430 945 1335 970 1510 S 962 1960 882 2000 C 602 2080 60 2005 30 2190 S 45 2550 93 2700 C 240 2790 932 2720 975 2950 S 958 4180 906 4270 C 874 4350 755 4410 745 4450'
// One static vector clip for both wires and plugs. A full-height alpha mask
// on each moving element forces Safari to rasterize the whole tour on scroll.
// Merge overlapping caption and photo cutouts by scanning their horizontal bands.
function printableArea(bounds: Element, width: number, height: number) {
  const holes = Array.from(bounds.querySelectorAll<SVGRectElement>('rect'), rect => {
    const x = rect.x.baseVal.value, y = rect.y.baseVal.value
    return { x, y, right: x + rect.width.baseVal.value, bottom: y + rect.height.baseVal.value }
  }).filter(r => r.right > r.x && r.bottom > r.y).sort((a,b) => a.x - b.x)
  const edges = [...new Set([0, height, ...holes.flatMap(r => [r.y, r.bottom])])]
    .filter(y => y >= 0 && y <= height).sort((a,b) => a-b)
  let path = ''
  for (let i=1; i<edges.length; i++) {
    const top = edges[i-1], bottom = edges[i]
    let left = 0
    for (const r of holes) {
      if (r.y >= bottom || r.bottom <= top) continue
      const end = Math.min(width,r.x)
      if (end > left) path += `M${left} ${top}H${end}V${bottom}H${left}Z`
      left = Math.max(left,r.right)
    }
    if (left < width) path += `M${left} ${top}H${width}V${bottom}H${left}Z`
  }
  return path
}

export default function JourneyCables(){
  const svg=useRef<SVGSVGElement>(null)
  useEffect(()=>{
    const drawing=svg.current, root=drawing?.parentElement;if(!root||!drawing)return
    const stops=Array.from(root.querySelectorAll<HTMLElement>('[data-wire-stop]'))
    if(stops.length<3)return
    const paths=[drawing.querySelector('#lead-copper'),drawing.querySelector('#lead-wine')],spine=drawing.querySelector<SVGPathElement>('#cable-spine');let raf=0
    type Point={x:number;y:number}
    type Route={group:SVGGElement;tip:SVGGElement;length:number;levels:number[];points:Point[];distances:number[];last:number}
    let routes:Route[]=[], docTop=0, motion=true, drawFrame=0
    const connection=(navigator as Navigator&{connection?:EventTarget&{saveData?:boolean}}).connection
    const draw=()=>{
      drawFrame=0;if(!drawing||!motion||!routes.length)return
      const reach=window.scrollY-docTop+document.documentElement.clientHeight*.88
      for(const [i,r] of routes.entries()){
        const y=reach-i*(innerWidth<761?7:15),arr=r.levels
        let lo=0,hi=arr.length-1
        while(lo<hi){const m=(lo+hi)>>>1;if(arr[m]<y)lo=m+1;else hi=m}
        const index=Math.max(1,lo),span=Math.max(.25,arr[index]-arr[index-1])
        const f=Math.max(0,Math.min(1,(y-arr[index-1])/span))
        const distance=y>=arr[arr.length-1]?r.length:y<arr[0]?0:r.distances[index-1]+f*(r.distances[index]-r.distances[index-1]);const t=distance/r.length;if(Math.abs(distance-r.last)<.7)continue;r.last=distance
        r.group.style.strokeDashoffset=String(r.length-distance)
        const show=t>.001&&t<.999;r.tip.style.opacity=show?'1':'0'
        if(show){const q=r.points[index-1],next=r.points[index],p={x:q.x+(next.x-q.x)*f,y:q.y+(next.y-q.y)*f};const angle=Math.atan2(next.y-q.y,next.x-q.x)*180/Math.PI
          r.tip.setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+angle+') scale('+(innerWidth<761?.56:.84)+')')}
      }
    }
    const wake=()=>{if(motion&&!drawFrame)drawFrame=requestAnimationFrame(draw)}
    const sync=()=>{motion=!reducedMotion()&&!connection?.saveData;drawing.dataset.draw=motion?'follow':'static'
      for(const r of routes){r.last=-10;r.group.style.strokeDasharray=motion?r.length+' '+(r.length+2):'';r.group.style.strokeDashoffset=motion?String(r.length):'';r.tip.style.opacity='0'}
      if(motion)draw()
    }
    const layout=()=>{
      raf=0;const base=root.getBoundingClientRect(),w=base.width,h=base.height;if(!w||!h||!spine)return
      const small=w<761,rail=small?Math.max(5,w*.014):Math.max(16,Math.min(54,w*.03))
      const edge=(side:number,i:number)=>side>0?w-rail-i*(small?7.5:15):rail+i*(small?7.5:15)
      drawing.setAttribute('viewBox','0 0 '+w+' '+h)
      const rects=stops.map(n=>{const b=n.getBoundingClientRect();return {top:b.top-base.top,bottom:b.bottom-base.top,height:b.height}})
      const a=root.querySelector('.exit-jack')?.getBoundingClientRect()
      const px=(v:number)=>Math.round(v*10)/10, pt=(x:number,y:number)=>px(x)+' '+px(y)
      const box=(selector:string)=>{const n=root.querySelector(selector);if(!n)return null;const b=n.getBoundingClientRect();return {left:b.left-base.left,right:b.right-base.left,top:b.top-base.top,bottom:b.bottom-base.top,width:b.width,height:b.height}}
      const hero=box('.studio-entry-plate .room-frame'),booth=box('.booth-door'),glass=box('.glass-image img'),rack=box('.desk-print'),bRoom=box('.arrival-room-window')
      const mask=drawing.querySelector('#wire-behind-print')
      if(mask){
        const windows=[bRoom,booth,glass,rack,hero,box('.wall-shot'),box('.wall-swatch')]
        Array.from(mask.querySelectorAll('[data-window]')).forEach((node,index)=>{const b=windows[index];if(!b)return;node.setAttribute('x',String(b.left));node.setAttribute('y',String(b.top+.5));node.setAttribute('width',String(b.width));node.setAttribute('height',String(b.height-1));node.setAttribute('rx',String(index===0?9:2))})
        const labelMask=mask.querySelector('[data-label-knockouts]')
        if(labelMask){
          const frag=document.createDocumentFragment(),names='figcaption,.wall-text,.mic-controls .warm-session-copy,.exit-plate small,.exit-plate>span,.warm-close-copy'
          for(const block of root.querySelectorAll(names)){
            const walker=document.createTreeWalker(block,NodeFilter.SHOW_TEXT);let node:Node|null
            while((node=walker.nextNode())){if(!node.textContent?.trim())continue
              const range=document.createRange();range.selectNodeContents(node)
              for(const r of range.getClientRects()){if(r.width<1||r.height<1)continue
                const z=document.createElementNS('http://www.w3.org/2000/svg','rect');z.setAttribute('x',String(r.left-base.left-6));z.setAttribute('y',String(r.top-base.top-4));z.setAttribute('width',String(r.width+12));z.setAttribute('height',String(r.height+8));frag.append(z)}
            }
          }
          labelMask.replaceChildren(frag)
        }
        drawing.querySelector('#printable-area path')?.setAttribute('d', printableArea(mask,w,h))
      }
      const traces:Point[][]=[]
      {
        const i=.5,left=edge(-1,i),right=edge(1,i),slack=0,lobe=small?28:64
        const y=(k:number)=>rects[k].bottom, t=(k:number)=>rects[k].top, h=(k:number)=>rects[k].height
        const sx=hero?hero.left+hero.width*(small?.62:.40)+slack:w*.74
        const start=hero?hero.bottom-5:70
        let d='M '+pt(sx,start)
        const pts:Point[]=[{x:sx,y:start}]
        const C=(x1:number,y1:number,x2:number,y2:number,x3:number,y3:number)=>{
          d+=' C '+pt(x1,y1)+' '+pt(x2,y2)+' '+pt(x3,y3)
          // Long straight runs need far fewer samples than a tight turn.
          const a=pts[pts.length-1],spacing=(x1===a.x&&x2===a.x&&x3===a.x)||(y1===a.y&&y2===a.y&&y3===a.y)?32:6
          const count=Math.max(3,Math.ceil((Math.hypot(x1-a.x,y1-a.y)+Math.hypot(x2-x1,y2-y1)+Math.hypot(x3-x2,y3-y2))/spacing))
          for(let j=1;j<=count;j++){const t=j/count,o=1-t,aa=o*o*o,bb=3*o*o*t,cc=3*o*t*t,dd=t*t*t
            pts.push({x:aa*a.x+bb*x1+cc*x2+dd*x3,y:aa*a.y+bb*y1+cc*y2+dd*y3})}
        }
        // The leads emerge beneath the photograph, clear the caption, and turn toward the B Room.
        const level=Math.max(start+28,y(0)-(small?20:36))
        const bend=Math.min(small?27:53,(level-start)*.7,(sx-left)*.18)
        C(sx,start+(level-start-bend)*.35,sx,level-bend-(level-start-bend)*.15,sx,level-bend)
        C(sx,level-bend*.45,sx-bend*.45,level,sx-bend,level)
        C(sx-bend-(sx-left)*.16,level,left+bend+(sx-left)*.16,level,left+bend,level)
        C(left+bend*.45,level,left,level+bend*.45,left,level+bend)
        // A clean parallel turn in the blank band beneath the acoustic wall study.
        const sweep=(small?30:56),sill=y(1)-(small?20:34)
        C(left,t(1)+h(1)*.42,left,sill-sweep*2,left,sill-sweep)
        C(left,sill-sweep*.45,left+sweep*.45,sill,left+sweep,sill)
        C(w*.32,sill,w*.68,sill,right-sweep,sill)
        C(right-sweep*.45,sill,right,sill+sweep*.45,right,sill+sweep)
        // A deep sag into the microphone photo; the mat occludes the wire before it re-emerges.
        C(right,t(2)+h(2)*.30,right+lobe*.19,y(2)-lobe*.85,right-lobe*1.18,y(2)-lobe*.76+slack)
        const bx=booth?booth.left+booth.width*.32:w*.27,by=booth?booth.bottom:y(2)-lobe*1.8
        if(!small&&booth){C(w*.65,y(2)+lobe*.12+slack,bx+lobe*1.15,by+lobe*.6+slack,bx,by-5+slack);C(bx-lobe,by-lobe*.4+slack,left+lobe*.34,by-lobe*.78,left,by+lobe*.62)}
        else{C(w*.66,y(2)+lobe*.44+slack,left,y(2)-lobe*.2+slack,left,y(2)+lobe*.85)}
        // The lounge photograph covers the change in direction. On the visible side
        // the cable leaves straight down, then sweeps to the next page edge without a kink.
        const gx=glass?glass.left+glass.width*(small?.53:.38):w*.23,gy=glass?glass.bottom:y(3)-lobe*2
        C(left,t(3)+h(3)*.26,left,gy-lobe*1.7,left+lobe*.6,gy-lobe*1.4)
        C(left+lobe*1.4,gy-lobe*1.0,gx,gy-lobe*1.15,gx,gy-5)
        const endY=y(3)+lobe*.67,midX=gx+(right-gx)*.56,midY=gy+(endY-gy)*.58
        const dx=(right-gx)*.23,dy=(endY-gy)*.12
        C(gx,gy+(midY-gy)*.54,midX-dx,midY-dy,midX,midY)
        C(midX+dx,midY+dy,right,midY+(endY-midY)*.15,right,endY)
        // Leave the rack legend untouched. Turn under it in the bottom margin.
        const deskSill=y(4)-(small?19:35)
        C(right,t(4)+h(4)*.36,right,deskSill-sweep*2,right,deskSill-sweep)
        C(right,deskSill-sweep*.45,right-sweep*.45,deskSill,right-sweep,deskSill)
        C(w*.64,deskSill,w*.36,deskSill,left+sweep,deskSill)
        C(left+sweep*.45,deskSill,left,deskSill+sweep*.45,left,deskSill+sweep)
        // Hold the still frame as the camera pulls back. Do not drag a wire across the desk and windows.
        C(left,t(5)+h(5)*.36,left-lobe*.17,y(5)-lobe*1.55,left+lobe*.65,y(5)-lobe*1.10+slack)
        C(w*.18,y(5)+lobe*.46+slack,right,y(5)-lobe*1.4+slack,right,y(5)+lobe*.62)
        if(a){const ex=a.left-base.left+a.width*.5,ey=a.top-base.top+a.height*.55
          C(right,t(6)+h(6)*.24,right,ey+lobe*.20,right-lobe*.55,ey+lobe*.44+slack)
          C(right-lobe*1.2,ey+lobe*.75+slack,ex,ey+lobe*.70+slack,ex,ey)}
        // Sample one centreline only on layout. The normal gives each lead a
        // constant ink-to-ink gap, including around bends and on narrow screens.
        spine.setAttribute('d',d)
        const steps=pts.length-1,dist=[0]
        for(let k=1;k<=steps;k++)dist.push(dist[k-1]+Math.hypot(pts[k].x-pts[k-1].x,pts[k].y-pts[k-1].y))
        const length=dist[steps]
        const plugs=Array.from(root.querySelectorAll('.exit-jack i')).map(v=>v.getBoundingClientRect())
        const gap=small?7.5:14.5;drawing.dataset.inkGap=String(gap)
        paths.forEach((p,idx)=>{
          const sign=idx===0?-1:1,points:Point[]=[],coords=pts.map((pos,k)=>{
            const prev=pts[Math.max(0,k-1)],next=pts[Math.min(k+1,steps)],dx=next.x-prev.x,dy=next.y-prev.y
            const norm=Math.hypot(dx,dy)||1
            const u=Math.min(1,Math.max(0,(dist[k]-length+65)/65)),ease=u*u*(3-2*u)
            const dest=plugs[idx],delta=dest?dest.x+dest.width/2-base.left-pts[steps].x:sign*gap/2
            const finalY=dest?dest.y+dest.height/2-base.top-pts[steps].y:0
            const x=pos.x+(1-ease)*(-dy/norm)*sign*gap/2+ease*delta
            const y=pos.y+(1-ease)*(dx/norm)*sign*gap/2+ease*finalY
            points.push({x,y});return (k?'L':'M')+pt(x,y)
          })
          traces[idx]=points;p?.removeAttribute('transform');p?.setAttribute('d',coords.join(' '))
        })
      }
      docTop=base.top+window.scrollY
      routes=[]
      for(const id of ['wine','copper']){
        const path=drawing.querySelector<SVGPathElement>('#lead-'+id),group=drawing.querySelector<SVGGElement>('.lead-'+id),tip=drawing.querySelector<SVGGElement>('.tip-'+id)
        if(!path||!group||!tip)continue
        const points=traces[id==='copper'?0:1],distances=[0],levels=[points[0].y]
        // Budget scroll travel for horizontal runs too. Mapping only by Y
        // used to snap the plug across a whole row in one animation frame.
        const speed = Math.max(2.2, w / (document.documentElement.clientHeight * .44))
        for (let j=1; j<points.length; j++) {
          const p=points[j], q=points[j-1]
          const step=Math.hypot(p.x-q.x,p.y-q.y)
          distances.push(distances[j-1]+step)
          levels.push(Math.max(levels[j-1]+step/speed,p.y))
        }
        routes.push({group,tip,length:distances[points.length-1],levels,points,distances,last:-10})
      }
      sync();drawing.dataset.measured='true'
    }
    let disposed=false
    const queue=()=>{if(!raf&&!disposed)raf=requestAnimationFrame(layout)}
    queue()
    void document.fonts?.ready.then(queue);document.fonts?.addEventListener('loadingdone',queue);
    const copy=new MutationObserver(queue);for(const el of root.querySelectorAll('figcaption,.warm-session-copy,.warm-close-copy'))copy.observe(el,{subtree:true,childList:true,characterData:true});
    const off=onMotionChange(sync);window.addEventListener('scroll',wake,{passive:true});connection?.addEventListener?.('change',sync)
    const obs='ResizeObserver' in window?new ResizeObserver(queue):null;obs?.observe(root);stops.forEach(el=>obs?.observe(el));window.addEventListener('resize',queue)
    return()=>{disposed=true;copy.disconnect();document.fonts?.removeEventListener('loadingdone',queue);off();window.removeEventListener('scroll',wake);connection?.removeEventListener?.('change',sync);cancelAnimationFrame(drawFrame);obs?.disconnect();window.removeEventListener('resize',queue);cancelAnimationFrame(raf)}
  },[])
  return <svg className="journey-cables" viewBox="0 0 1000 4500" preserveAspectRatio="none" aria-hidden="true" focusable="false" ref={svg}>
    <defs><clipPath id="printable-area"><path/></clipPath><g id="wire-behind-print">{[0,1,2,3,4,5,6].map(n=><rect key={n} data-window={n} fill="black"/>)}<g data-label-knockouts="" fill="black"/></g><path id="cable-spine" d={fallback}/><path id="lead-copper" d={fallback}/><path id="lead-wine" d={fallback} transform="translate(-8 6)"/></defs>
    <g className="unmeasured-leads" fill="none" aria-hidden="true"><path d="M14 0V4500" stroke="var(--lead-rust)"/><path d="M28 0V4500" stroke="var(--lead-honey)"/></g>
    <g clipPath="url(#printable-area)">
    {(['wine','copper'] as const).map(c=><g key={c} className={'one-lead lead-'+c} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <use href={'#lead-'+c} className="wire-ink"/>
    </g>)}
    {(['wine','copper'] as const).map(c=><g key={c} className={'moving-plug tip-'+c} opacity="0" aria-hidden="true">
      <CablePlug/>
    </g>)}
    </g>
  </svg>
}
