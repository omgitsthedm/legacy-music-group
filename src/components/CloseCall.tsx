import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Frame from './Frame'
import {studioImages,type StudioImage} from '../lib/studio-images'
import {BOOKING_HANDOFF_URL} from '../lib/handoff'

type Shape='arch'|'pill'|'round'|'soft'
export default function CloseCall({eyebrow='Your next session',title='What will you make?',voice='Share your project and a few dates. We’ll help you plan the session.',image=studioImages.isoBoothMic,focus='',cta='Email the studio',ctaHref=BOOKING_HANDOFF_URL,secondary}:{eyebrow?:string;title?:ReactNode;voice?:string;image?:StudioImage;shape?:Shape;focus?:string;cta?:string;ctaHref?:string;secondary?:{to:string;label:string}}){
 return <section className="brand-close"><div className="brand-close-layout"><div className="brand-close-copy"><p className="eyebrow text-[#c99b58]">{eyebrow}</p><h2>{title}</h2><p>{voice}</p><div className="brand-close-actions"><a href={ctaHref} className="btn-gold" data-legacy-event="booking_start">{cta}</a>{secondary&&<Link to={secondary.to} className="journey-link">{secondary.label}</Link>}</div></div><div className="brand-close-photo"><Frame image={image} className="w-full" imgClassName={focus} sizes="(min-width:1024px) 40vw, 92vw"/></div></div></section>
}
