import { Link } from 'react-router-dom'
import { ListMusic } from 'lucide-react'
import '../styles/session-guide.css'

export function GuideLink({session='song'}:{session?:string}){
  return <Link className="guide-shortcut" data-session={session} to={'/book?session='+session}><ListMusic aria-hidden="true" size={20} strokeWidth={1.7}/>Plan a session</Link>
}
