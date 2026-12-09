import StudioAdminPanel from '../components/StudioAdminPanel'
import { useSeo } from '../lib/seo'

export default function StudioAdmin() {
  useSeo({ title: 'Studio Access', description: 'Private Legacy Music Group studio operations.', path: '/studio-admin', noindex: true })
  return <div className="pt-20"><section className="min-h-[70vh] px-[clamp(1.25rem,5vw,4rem)] py-[clamp(4rem,8vw,6rem)]"><div className="mx-auto max-w-[1200px]"><StudioAdminPanel /></div></section></div>
}
