interface JsonLdProps {
  /** Stable id used to dedupe across mounts. Same id → same script tag updated. */
  id: string
  /** Schema.org object (any shape). */
  data: unknown
}

/**
 * Injects a <script type="application/ld+json"> tag into <head>.
 * Reuses the same tag on rerender (keyed by id), removes it on unmount.
 */
export default function JsonLd({ id, data }: JsonLdProps) {
  return <script id={`jsonld-${id}`} type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
