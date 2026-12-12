import {useId} from 'react'

/** A printed swatch of alternating acoustic slats. It is a graphic motif,
 * never an audio measurement or an assertion about the studio's equipment. */
export default function SoundBlocks({variant='panel'}:{variant?:'panel'|'strip'|'mark'}){
  const id='slat-'+useId().replace(/[^\w-]/g,'')
  const columns=variant==='mark'?3:variant==='strip'?8:6,rows=variant==='strip'?1:2
  return <svg aria-hidden="true" focusable="false" data-sound-blocks={variant} className={'sound-blocks sound-'+variant}
    viewBox={`0 0 ${columns*24-3} ${rows*24-3}`} fill="currentColor">
    <defs><g id={id}>{[0,1,2,3].map(j=><rect key={j} y={j*5.5} width={21} height={3.75}/>)}</g></defs>
    {Array.from({length:columns*rows},(_,i)=>{const x=i%columns,y=Math.floor(i/columns);return <use key={i} href={'#'+id}
      transform={`translate(${x*24} ${y*24})${(x+y)%2?' rotate(90 10.5 10.5)':''}`}/>})}
  </svg>
}
