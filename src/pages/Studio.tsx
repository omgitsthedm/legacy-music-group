import SoundBlocks from '../components/SoundBlocks'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import JsonLd from '../components/JsonLd'
import StudioPhoto, { type PhotoName } from '../components/StudioPhoto'
import { useSeo } from '../lib/seo'
import { buildBreadcrumbSchema } from '../lib/schemas'
import { pageColors, usePageColor } from '../lib/page-theme'
import { useStudioScenes } from '../lib/studio-motion'
import { BOOKING_HANDOFF_URL } from '../lib/handoff'

const photographs: { name: PhotoName; label: string; alt: string; kind: 'Rooms' | 'Details' }[] = [
  { name: 'control-room-day', label: 'Control Room A, daylight', alt: 'Sunlight across the sofa, floor and mixing console in Control Room A.', kind: 'Rooms' },
  { name: 'vocal-mic-portrait', label: 'At the microphone', alt: 'Microphone and pop filter inside the recording booth.', kind: 'Details' },
  { name: 'b-room-wide', label: 'The B Room', alt: 'Production desk, leather seating and stone walls in the B Room.', kind: 'Rooms' },
  { name: 'headphones', label: 'Between takes', alt: 'Headphones against red acoustic treatment.', kind: 'Details' },
  { name: 'vocal-booth-door', label: 'The vocal booth', alt: 'The red-lit vocal booth seen through its glass doorway.', kind: 'Rooms' },
  { name: 'b-room-instruments', label: 'Keys and strings', alt: 'Piano, guitar and yellow chair against the B Room stone wall.', kind: 'Details' },
  { name: 'control-room-night', label: 'Control Room A, evening', alt: 'Control Room A mixing desk and monitors in evening light.', kind: 'Rooms' },
  { name: 'vocal-mic-violet', label: 'A closer listen', alt: 'Studio microphone under violet light.', kind: 'Details' },
  { name: 'b-room-entry', label: 'Writing room', alt: 'A wide view of the B Room and the entrance to the vocal booth.', kind: 'Rooms' },
  { name: 'stone-acoustics', label: 'Texture and sound', alt: 'Stone wall, studio monitor and acoustic panels in the B Room.', kind: 'Details' },
  { name: 'lounge-wide', label: 'Take a moment', alt: 'Leather sofas and a table in the studio lounge.', kind: 'Rooms' },
  { name: 'vocal-booth-red', label: 'In the booth', alt: 'The red vocal booth with microphone and recording screen.', kind: 'Rooms' },
]
export default function Studio() {
  usePageColor()
  const root = useRef<HTMLDivElement>(null)
  useStudioScenes(root)
  const dialog = useRef<HTMLDialogElement>(null)
  const [filter, setFilter] = useState('All photographs')
  const [selected, setSelected] = useState<number | null>(null)
  useEffect(() => {
    if (selected !== null && !dialog.current?.open) dialog.current?.showModal()
  }, [selected])
  useSeo({ title: 'Inside Our Deep Ellum Recording Studio', description: 'Inside Legacy Music Group: Control Room A, the B Room, the ISO booth and the lounge at 2815 Main St in Deep Ellum, Dallas.', path: '/studio' })
  return <div ref={root} className="studio-journey rooms-journey cord-story">

    <JsonLd id="studio-breadcrumb" data={buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Studio', path: '/studio' }])} />
    <section className="journey-shell rooms-opening" data-scene-color={pageColors.linen}><p className="journey-eyebrow">2815 Main Street · Deep Ellum</p><div className="title-imprint room-finger"><h1>Inside Legacy</h1><SoundBlocks variant="strip"/></div><div className="rooms-intro"><p>Control Room A, the B Room and our vocal booth on Main Street in Dallas.</p><Link className="journey-link" to="/gear">Explore the equipment</Link><a className="journey-link" href="#studio-photos">View studio photographs</a></div></section>
    <section id="studio-photos" tabIndex={-1} className="journey-shell rooms-library" data-scene-color={pageColors.linen} aria-label="Studio photographs"><div className="journey-room-controls" role="group" aria-label="Filter studio photographs">{['All photographs','Rooms','Details'].map(label => <button type="button" key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>)}</div><div className="rooms-gallery">{photographs.map((photo,i) => (filter === 'All photographs' || photo.kind === filter) && <figure key={photo.name} className={`rooms-gallery-photo rooms-gallery-photo-${i % 4}`}><button type="button" onClick={() => setSelected(i)} aria-label={`Enlarge ${photo.label}`}><StudioPhoto priority={i === 0} name={photo.name} alt={photo.alt} sizes="(min-width: 900px) 60vw, 100vw" /><span className="rooms-enlarge" aria-hidden="true">View photograph</span></button><figcaption>{photo.label}</figcaption></figure>)}</div></section>
    <section className="rooms-notes" data-scene-color={pageColors.oat}><div className="journey-shell"><h2>Recording setup</h2><div><p>We track and mix in Pro Tools on the Avid C24 in Control Room A. The B Room has a piano, guitar and production workstation. Vocals and narration go in the isolated booth.</p><p>Email us the dates you have in mind and what you’ll be recording.</p><a className="journey-button" href={BOOKING_HANDOFF_URL} data-legacy-event="booking_start">Email the studio</a></div></div></section>
    <dialog ref={dialog} className="studio-lightbox" data-lenis-prevent aria-labelledby="studio-lightbox-caption" onClose={() => setSelected(null)} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <button type="button" className="lightbox-close" onClick={() => dialog.current?.close()}>Close photograph</button>
      {selected !== null && <figure><StudioPhoto name={photographs[selected].name} alt={photographs[selected].alt} sizes="90vw" /><figcaption id="studio-lightbox-caption">{photographs[selected].label}</figcaption></figure>}
    </dialog>
  </div>
}
