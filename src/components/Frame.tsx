import { photoSources, type StudioImage } from '../lib/studio-images'

type Shape = 'arch' | 'pill' | 'round' | 'soft'

/**
 * A studio photograph in one of the lit frames. The ring is the thin gold
 * line offset from the edge; it marks the frames that matter most.
 */
export default function Frame({
  image,
  shape = 'soft',
  ring = false,
  className = '',
  imgClassName = '',
  priority = false,
  sizes,
}: {
  image: StudioImage
  shape?: Shape
  ring?: boolean
  className?: string
  imgClassName?: string
  priority?: boolean
  sizes?: string
}) {
  return (
    <div className={`frame frame-${shape} ${ring ? 'frame-ring' : ''} ${className}`}>
      <img
        src={image.src}
        srcSet={photoSources(image)}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={sizes}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        className={`brand-photo ${imgClassName}`}
      />
    </div>
  )
}
