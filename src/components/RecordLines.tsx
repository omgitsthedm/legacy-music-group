/** Fine concentric rules reference record-sleeve graphics, never a simulated player. */
export default function RecordLines({ className = '' }: { className?: string }) {
  return <svg className={`record-lines ${className}`} viewBox="0 0 600 600" fill="none" aria-hidden="true" focusable="false">
    {[216, 232, 248, 264, 280, 296].map(radius => <circle key={radius} cx="300" cy="300" r={radius} stroke="currentColor" strokeWidth="1" />)}
  </svg>
}
