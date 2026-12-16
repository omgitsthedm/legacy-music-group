export const CONSENT_KEY = 'legacy:analytics-consent:v1'
export const ADS_CONSENT_KEY = 'legacy:ads-consent:v1'
export const QA_SESSION_KEY = 'legacy:analytics-qa-session:v1'

export type AnalyticsConsent = 'granted' | 'denied' | null
export type StorageRead = { available: boolean; value: AnalyticsConsent }
export type SessionQaRead = { available: boolean; active: boolean }

const FUTURE_HOSTS = new Set(['legacymusicgroup.com', 'www.legacymusicgroup.com'])
export const PUBLIC_PATHS: ReadonlySet<string> = new Set([
  '/',
  '/blog',
  '/blog/artist-development-dallas-choosing-studio',
  '/blog/first-studio-session-dallas',
  '/blog/inside-legacy-studio',
  '/blog/mixing-mastering-pricing-dallas',
  '/blog/rap-recording-dallas',
  '/blog/recording-studios-in-deep-ellum-guide',
  '/book',
  '/contact',
  '/events',
  '/faq',
  '/gear',
  '/music',
  '/neighborhoods/bishop-arts',
  '/neighborhoods/deep-ellum',
  '/neighborhoods/frisco',
  '/neighborhoods/plano',
  '/neighborhoods/richardson',
  '/neighborhoods/uptown',
  '/policies',
  '/pricing',
  '/privacy',
  '/reviews',
  '/services',
  '/services/audiobooks',
  '/services/band-recording',
  '/services/singer-songwriter',
  '/services/mixing-mastering',
  '/services/music-production',

  '/services/artist-development',
  '/services/podcasts',
  '/services/r-and-b',
  '/services/rap-recording',
  '/services/voiceover',
  '/spoken-word',
  '/studio',
  '/terms',
])

export function readStoredConsent(storage: Storage | null): StorageRead {
  if (!storage) return { available: false, value: null }
  try {
    const value = storage.getItem(CONSENT_KEY)
    return { available: true, value: value === 'granted' || value === 'denied' ? value : null }
  } catch {
    return { available: false, value: null }
  }
}

export function writeStoredConsent(storage: Storage | null, value: Exclude<AnalyticsConsent, null>) {
  if (!storage) return false
  try {
    storage.setItem(CONSENT_KEY, value)
    return true
  } catch {
    return false
  }
}

export function readStoredAdsConsent(storage: Storage | null): StorageRead {
  if (!storage) return { available: false, value: null }
  try {
    const value = storage.getItem(ADS_CONSENT_KEY)
    return { available: true, value: value === 'granted' || value === 'denied' ? value : null }
  } catch {
    return { available: false, value: null }
  }
}

export function writeStoredAdsConsent(storage: Storage | null, value: Exclude<AnalyticsConsent, null>) {
  if (!storage) return false
  try {
    storage.setItem(ADS_CONSENT_KEY, value)
    return true
  } catch {
    return false
  }
}

export function isValidAdsPixelId(value: string | undefined): value is string {
  return typeof value === 'string' && /^[0-9]{5,20}$/.test(value.trim())
}

export function hasQaQuery(href: string) {
  const search = new URL(href).searchParams
  return ['qa', 'test', 'debug'].some((key) => search.has(key))
}

/** A QA session must stay transport-disabled after navigation; unavailable session storage fails closed. */
export function readOrMarkQaSession(storage: Storage | null, href: string): SessionQaRead {
  const queryQa = hasQaQuery(href)
  if (!storage) return { available: false, active: true }
  try {
    const savedQa = storage.getItem(QA_SESSION_KEY) === '1'
    if (queryQa && !savedQa) storage.setItem(QA_SESSION_KEY, '1')
    return { available: true, active: queryQa || savedQa }
  } catch {
    return { available: false, active: true }
  }
}

export function analyticsConfigPayload(href: string) {
  const url = new URL(href)
  return {
    page_location: `${url.origin}${url.pathname}`,
    page_path: url.pathname,
    page_referrer: '',
  }
}

// Keep only a known discovery channel, never the source URL or its query.
// A link label identifies the placement, not a verified visitor identity or conversion.
const placements = new Set(['google-maps', 'apple-maps', 'bing-maps', 'instagram-bio', 'facebook-page',
  'instagram-story', 'facebook-post', 'voiceover-guide', 'studio-record', 'sessions-sounds',
  'dallas-film', 'texas-film', 'get-in-the-booth', 'loudmusic'])
export function discoverySource(referrer: string, search = '') {
  const tags = new URLSearchParams(search).getAll('via')
  if (tags.length === 1 && placements.has(tags[0])) return tags[0]
  if (!referrer) return 'unattributed'
  let host: string
  try { host = new URL(referrer).hostname } catch { return 'unattributed' }
  for (const domain of ['google.com', 'bing.com', 'chatgpt.com', 'perplexity.ai', 'claude.ai',
    'instagram.com', 'facebook.com', 'youtube.com', 'maps.apple.com', 'legacymusicgroup.com']) {
    if (host === domain || host.endsWith('.' + domain)) return domain
  }
  return 'other'
}

// Never forward link text, recipients, message bodies or coordinates.
export function studioAction(href: string) {
  if (href.split('?')[0].toLowerCase() === 'mailto:mz@legacymusicgroup.com') return 'session_email_click'
  if (/^https:\/\/(www\.google\.com\/maps|maps\.apple\.com\/)\?/.test(href)) return 'directions_click'
  return null
}

// Only predefined values leave the browser. In particular, never infer context
// from the contents of a mailto link, a page title, user input or arbitrary tags.
const sessionKinds = new Set(['song', 'band', 'podcast', 'voice', 'book', 'mix', 'room', 'release', 'production'])
const rateKinds = new Set(['hourly', 'starter', 'pro', 'album', 'mix', 'packages'])
export function inquiryFields(path: string, item: {
  session?: string; mode?: string; rate?: string; hours?: string
}) {
  const fields: Record<string, string> = {}
  const route = path.replace(/\/$/, '')
  if (PUBLIC_PATHS.has(route) && route.startsWith('/services/')) fields.service_type = route.slice(10)
  if (route === '/music' || route === '/spoken-word') fields.service_type = route.slice(1)
  if (item.session && sessionKinds.has(item.session)) fields.session_kind = item.session
  if (item.mode === 'first' || item.mode === 'pro') fields.guide_mode = item.mode
  if (item.rate && rateKinds.has(item.rate)) fields.rate_option = item.rate
  if (item.hours && /^[2345]$/.test(item.hours)) fields.time_block = item.hours === '5' ? '5plus' : item.hours
  return fields
}

export function campaignItem(search: string) {
  const tags = new URLSearchParams(search).getAll('piece')
  return tags.length === 1 && /^lmg-(0[1-9]|[12][0-9]|3[0-9])$/.test(tags[0]) ? tags[0] : null
}

function hasIndexableRobots(robots: string | null) {
  if (!robots) return false
  const directives = robots.toLowerCase().split(',').map((value) => value.trim())
  return directives.includes('index') && !directives.includes('noindex')
}

export function isAnalyticsEligible(input: {
  href: string
  robots: string | null
  webdriver: boolean
  storageAvailable: boolean
  sessionQa: boolean
  consent: AnalyticsConsent
}) {
  const url = new URL(input.href)
  const isQa = input.sessionQa || hasQaQuery(input.href)
  return input.consent === 'granted'
    && input.storageAvailable
    && !input.webdriver
    && !isQa
    && url.protocol === 'https:'
    && FUTURE_HOSTS.has(url.hostname)
    && PUBLIC_PATHS.has(url.pathname === '/' ? '/' : url.pathname.replace(/\/$/, '')) && url.pathname !== '//'
    && hasIndexableRobots(input.robots)
}

export function shouldAppendGtm(input: { eligible: boolean; scriptAlreadyPresent: boolean }) {
  return input.eligible && !input.scriptAlreadyPresent
}

/** Ads measurement reuses the analytics eligibility boundary plus a configured pixel ID and no GPC opt-out. */
export function isAdsEligible(input: {
  href: string
  robots: string | null
  webdriver: boolean
  storageAvailable: boolean
  sessionQa: boolean
  consent: AnalyticsConsent
  pixelId: string | undefined
  gpc: boolean
}) {
  if (!isValidAdsPixelId(input.pixelId) || input.gpc) return false
  return isAnalyticsEligible(input)
}

export function shouldAppendPixel(input: { eligible: boolean; scriptAlreadyPresent: boolean }) {
  return input.eligible && !input.scriptAlreadyPresent
}

export function consentTransition(input: {
  previous: AnalyticsConsent
  next: Exclude<AnalyticsConsent, null>
  eligible: boolean
  measurementId: string | null
}) {
  if (input.next === 'granted') return input.eligible ? 'load' : 'hold'
  if (input.previous !== 'granted') return 'deny'
  return input.measurementId ? 'disable' : 'reload'
}
