export type PhotoName = 'control-room-day' | 'control-room-night' | 'headphones' | 'vocal-mic-portrait' | 'vocal-booth-red' | 'vocal-booth-door' | 'vocal-mic-violet' | 'b-room-wide' | 'b-room-entry' | 'b-room-instruments' | 'stone-acoustics' | 'lounge-wide'

/** Responsive derivatives of the owner-authorized studio photo studies prepared for review. */
export default function StudioPhoto({ name, alt, className = '', priority = false, eager = false, sizes = '(min-width: 900px) 60vw, 100vw' }: { name: PhotoName; alt: string; className?: string; priority?: boolean; eager?: boolean; sizes?: string }) {
  return <img className={`brand-photo ${className}`} src={`/images/editorial/${name}-1280.webp`} srcSet={[640, 1280, 1920].map(w => `/images/editorial/${name}-${w}.webp ${w}w`).join(', ')} sizes={sizes} alt={alt} width={1536} height={1024} loading={priority || eager ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />
}
