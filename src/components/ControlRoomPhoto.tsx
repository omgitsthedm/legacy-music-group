import { Link } from 'react-router-dom'
import { pageColors } from '../lib/page-theme'
import { studioImages } from '../lib/studio-images'
import StudioCord from './StudioCord'
import StudioPhoto from './StudioPhoto'

const rack=studioImages.outboardRack

const deskCopy={
  all:'In Control Room A, listen back with the engineer and choose the take you want to keep.',
  music:'Listen to the full mix on the studio monitors. The engineer can solo a part or pull up two takes side by side.',
  voice:'If a line needs another read, mark the spot during playback. You can pick it up in the booth.',
} as const

export default function ControlRoomPhoto({path}:{path?:'music'|'voice'}){
  return <section id="at-the-desk" className="desk-chapter" data-beat="route" data-wire-stop="desk" data-scene-color={pageColors.oat} aria-labelledby="desk-heading">
    <div className="desk-intro"><div><p className="session-folio">05 / 06 <i/> Mixing</p><h2 id="desk-heading">The mixing desk</h2></div><p>{deskCopy[path??'all']}</p></div>
    <figure id="control-room" className="rack-photo">
      <div className="desk-print">
        <div className="rack-window"><div className="rack-plane">
          <img src={rack.src} width={rack.width} height={rack.height} srcSet={`/images/outboard-rack-640.webp 640w, /images/outboard-rack-960.webp 960w, ${rack.src} 1600w`} sizes="(max-width: 680px) 110vw, (min-width: 1570px) 1080px, 69vw" loading="lazy" decoding="async" alt="The patchbay, amber meter and console in Legacy’s Control Room A."/>
        </div></div>
        <div className="desk-side">
          <div className="desk-wide"><StudioPhoto name="control-room-day" sizes="(max-width:680px) 38vw, 25vw" alt="Daylight across the wood floor and mixing desk in Control Room A."/></div>
          <div className="rack-detail" id="studio-patch">
          <div className="patch-detail-label" aria-hidden="true">Patchbay · detail</div>
          <StudioCord/>
          </div>
        </div>
      </div>
      <figcaption className="take-caption rack-legend"><span>Control Room A <i>·</i> The outboard rack</span><Link className="print-link" to="/gear">Equipment list</Link></figcaption>
    </figure>
  </section>
}
