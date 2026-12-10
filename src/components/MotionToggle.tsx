import { Pause, Play } from 'lucide-react'
import { useMotionPaused } from '../lib/motion'

/**
 * "Pause motion": stops the smooth scroll, the pinned walk, the reveals and
 * the page transitions on this site, for this browser. The system setting is
 * honoured regardless; this is for visitors who did not set one.
 */
export default function MotionToggle({ className = '' }: { className?: string }) {
  const [paused, setPaused] = useMotionPaused()
  return (
    <button
      type="button"
      aria-pressed={paused}
      onClick={() => setPaused(!paused)}
      className={`inline-flex min-h-[36px] items-center gap-2 font-body text-[0.85rem] text-[rgba(241,234,223,0.66)] transition-colors duration-300 hover:text-[#f1eadf] ${className}`}
    >
      {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
      {paused ? 'Resume motion' : 'Pause motion'}
    </button>
  )
}
