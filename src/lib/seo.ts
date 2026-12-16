import { createContext, useContext, useEffect } from 'react'

import { PUBLIC_PATHS } from './analytics-gate'

const SITE = {
  name: 'Legacy Music Group',
  url: import.meta.env.VITE_SITE_ORIGIN,
  defaultDescription: 'Studio information and direct contact for Legacy Music Group in Dallas.',
  defaultOgImage: '/images/og-legacy-studio.jpg',
  twitterHandle: '@LegacyMusicGrp',
  locale: 'en_US',
} as const

export interface SeoOptions {
  title: string
  description?: string
  path?: string
  ogImage?: string
  ogType?: 'website' | 'article' | 'profile'
  noindex?: boolean
}

// Each server render owns its capture; no global page state leaks between routes.
export const SeoCaptureContext = createContext<{ current?: SeoOptions } | null>(null)

export function webpageSchema(options: SeoOptions) {
  const url = `${SITE.url}${options.path || '/'}`
  return { '@context': 'https://schema.org', '@type': options.path === '/contact' ? 'ContactPage' : 'WebPage',
    '@id': `${url}#webpage`, url, name: options.title,
    description: options.description || SITE.defaultDescription,
    isPartOf: { '@id': `${SITE.url}/#website` }, about: { '@id': `${SITE.url}/#localbusiness` } }
}

const setOrCreateMeta = (
  selector: string,
  attr: 'name' | 'property',
  attrValue: string,
  content: string,
) => {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, attrValue)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

const setOrCreateLink = (rel: string, href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.rel = rel
    document.head.appendChild(el)
  }
  el.href = href
}

export function applySeo({
  title,
  description = SITE.defaultDescription,
  path = '',
  ogImage = SITE.defaultOgImage,
  ogType = 'website',
  noindex = false,
}: SeoOptions) {
  const fullTitle =
    title === SITE.name ? title : `${title} | ${SITE.name}`
  const url = `${SITE.url}${path}`
  const fullOgImage = ogImage.startsWith('http') ? ogImage : `${SITE.url}${ogImage}`

  document.title = fullTitle

  setOrCreateMeta('meta[name="description"]', 'name', 'description', description)
  setOrCreateMeta(
    'meta[name="robots"]',
    'name',
    'robots',
    !noindex && import.meta.env.VITE_RELEASE_MODE === 'production' ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' : 'noindex, nofollow',
  )

  // Open Graph
  setOrCreateMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle)
  setOrCreateMeta('meta[property="og:description"]', 'property', 'og:description', description)
  setOrCreateMeta('meta[property="og:type"]', 'property', 'og:type', ogType)
  setOrCreateMeta('meta[property="og:url"]', 'property', 'og:url', url)
  setOrCreateMeta('meta[property="og:image"]', 'property', 'og:image', fullOgImage)
  setOrCreateMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', fullTitle)
  setOrCreateMeta('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', fullTitle)
  setOrCreateMeta('meta[property="og:site_name"]', 'property', 'og:site_name', SITE.name)
  setOrCreateMeta('meta[property="og:locale"]', 'property', 'og:locale', SITE.locale)

  // Twitter
  setOrCreateMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image')
  setOrCreateMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle)
  setOrCreateMeta(
    'meta[name="twitter:description"]',
    'name',
    'twitter:description',
    description,
  )
  setOrCreateMeta('meta[name="twitter:image"]', 'name', 'twitter:image', fullOgImage)

  setOrCreateLink('canonical', url)
  let page = document.getElementById('jsonld-page')
  if (!page) {
    page = document.createElement('script')
    page.id = 'jsonld-page'
    page.setAttribute('type', 'application/ld+json')
    document.head.appendChild(page)
  }
  page.textContent = JSON.stringify(webpageSchema({ title, description, path }))
}

export function useSeo(options: SeoOptions) {
  const capture = useContext(SeoCaptureContext)
  // Resolve once for both initial HTML and navigations. Never derive paths
  // or alt text from untrusted visitor input.
  const path = options.path
  const card = path && PUBLIC_PATHS.has(path)
    ? '/images/share/' + (path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')) + '.jpg'
    : options.ogImage
  if (capture) capture.current = { ...options, ogImage: card }
  useEffect(() => {
    applySeo({ ...options, ogImage: card })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    options.title,
    options.description,
    options.path,
    card,
    options.ogType,
    options.noindex,
  ])
}

export { SITE }
