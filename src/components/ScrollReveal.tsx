import type { ReactNode } from 'react'
interface ScrollRevealProps { children:ReactNode;className?:string;delay?:number;direction?:'up'|'down'|'left'|'right' }
/** Text stays readable; motion is assigned to photographic planes in the shared brand CSS. */
export default function ScrollReveal({children,className=''}:ScrollRevealProps){return <div className={className}>{children}</div>}
