import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import Frame from './Frame'
import SoundBlocks from './SoundBlocks'
import type { StudioImage } from '../lib/studio-images'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'

type Shape='arch'|'pill'|'round'|'soft'
/** Shared film typography, quiet metadata and a plate of real studio photography. */
export default function PageOpener({eyebrow,title,voice,body,image,focus='',back,cta='Email the studio',ctaHref=BOOKING_HANDOFF_URL,secondary,headlineProps,children}:{eyebrow?:string;title:ReactNode;voice?:string;body?:ReactNode;image?:StudioImage;shape?:Shape;focus?:string;back?:{to:string;label:string};cta?:string|null;ctaHref?:string;secondary?:{to:string;label:string};headlineProps?:Record<string,unknown>;children?:ReactNode}){
 return <section className={`brand-opener ${!image?'brand-opener-no-photo':''}`}><div className="brand-opener-layout"><div className="brand-opener-copy">
  {back&&<Link to={back.to} className="mb-6 inline-flex min-h-11 items-center gap-2 text-base text-[#655442]"><ChevronLeft size={16} aria-hidden="true"/>{back.label}</Link>}
  <div className="folio-imprint"><SoundBlocks variant="mark"/>{eyebrow&&<p className="eyebrow">{eyebrow}</p>}</div><h1 {...headlineProps}>{title}</h1>
  {voice&&<p className="brand-opener-voice">{voice}</p>}{body&&<div className="brand-opener-body">{body}</div>}
  {(cta||secondary)&&<div className="brand-opener-actions">{cta&&<a className="btn-gold btn-press" href={ctaHref} data-legacy-event="booking_start">{cta}</a>}{secondary&&<Link className="journey-link" to={secondary.to}>{secondary.label}</Link>}</div>}
  {children}
 </div>{image&&<div className="brand-opener-photo"><Frame image={image} priority className="w-full" imgClassName={focus} sizes="(min-width:1024px) 44vw, 92vw"/></div>}</div></section>
}
