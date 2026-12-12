export type PhotoName = 'control-room-day' | 'control-room-night' | 'headphones' | 'vocal-mic-portrait' | 'vocal-booth-red' | 'vocal-booth-door' | 'vocal-mic-violet' | 'b-room-wide' | 'b-room-entry' | 'b-room-instruments' | 'stone-acoustics' | 'lounge-wide'

const dimensions: Record<PhotoName, readonly [number, number]> = {"b-room-entry": [1280, 720], "b-room-instruments": [1280, 720], "b-room-wide": [1280, 855], "control-room-day": [1280, 853], "control-room-night": [1280, 720], "headphones": [1280, 855], "lounge-wide": [1280, 855], "stone-acoustics": [1280, 720], "vocal-booth-door": [1280, 853], "vocal-booth-red": [1280, 720], "vocal-mic-portrait": [1024, 1536], "vocal-mic-violet": [1280, 720]}

const originalWidths: Record<PhotoName, number> = {"b-room-entry": 1672, "b-room-instruments": 1672, "b-room-wide": 1535, "control-room-day": 1536, "control-room-night": 1672, "headphones": 1535, "lounge-wide": 1535, "stone-acoustics": 1672, "vocal-booth-door": 1536, "vocal-booth-red": 1672, "vocal-mic-portrait": 1024, "vocal-mic-violet": 1672}

/** Responsive derivatives of the owner-authorized studio photo studies prepared for review. */
export default function StudioPhoto({ name, alt, className = '', priority = false, eager = false, sizes = '(min-width: 900px) 60vw, 100vw' }: { name: PhotoName; alt: string; className?: string; priority?: boolean; eager?: boolean; sizes?: string }) {
  return <img className={`brand-photo ${className}`} src={`/images/editorial/${name}-1280.webp`} srcSet={[320, 640, 960, 1280, 1920].filter((w, i, all) => i === 0 || Math.min(w, originalWidths[name]) !== Math.min(all[i - 1], originalWidths[name])).map(w => `/images/editorial/${name}-${w}.webp ${Math.min(w, originalWidths[name])}w`).join(', ')} sizes={sizes} alt={alt} width={dimensions[name][0]} height={dimensions[name][1]} loading={priority || eager ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />
}
