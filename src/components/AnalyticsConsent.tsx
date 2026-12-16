import { useEffect, useRef, useState } from 'react'
import {
  CONSENT_KEY,
  analyticsConfigPayload,
  inquiryFields,
  campaignItem,
  studioAction,
  discoverySource,
  consentTransition,
  isAdsEligible,
  isAnalyticsEligible,
  isValidAdsPixelId,
  readOrMarkQaSession,
  readStoredAdsConsent,
  readStoredConsent,
  shouldAppendGtm,
  shouldAppendPixel,
  writeStoredAdsConsent,
  writeStoredConsent,
  type AnalyticsConsent as Consent,
} from '../lib/analytics-gate'

const GTM_CONTAINER_ID = 'GTM-PP6RZB73'
// The studio stream is configured by GTM. Route clicks there without a second config or page view.
const STUDIO_STREAM = 'G-SES6T662HC'
// Reload on withdrawal to tear down the entire container.
const MEASUREMENT_ID: string | null = null
// Meta Pixel ID for ads measurement, set in the production Netlify environment.
// Empty means off: no Meta script loads and the ads choice never renders.
const META_PIXEL_ID = (() => {
  const raw = (import.meta.env.VITE_META_PIXEL_ID as string | undefined) ?? ''
  return isValidAdsPixelId(raw) ? raw.trim() : ''
})()

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
    _fbq?: unknown
    [key: `ga-disable-${string}`]: boolean | undefined
  }
}

/** Google’s documented arguments-object transport; this is not an array-of-arguments wrapper. */
function gtag(...args: unknown[]) {
  void args
  window.dataLayer = window.dataLayer || []
  // eslint-disable-next-line prefer-rest-params -- Google requires the native arguments object here.
  window.dataLayer.push(arguments)
}

function browserStorage(): Storage | null {
  try { return window.localStorage } catch { return null }
}

function browserSessionStorage(): Storage | null {
  try { return window.sessionStorage } catch { return null }
}

function currentChoice() {
  return readStoredConsent(browserStorage())
}

function robotsDirective() {
  return document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? null
}

function eligibility(consent: Consent, storageAvailable: boolean) {
  const sessionQa = readOrMarkQaSession(browserSessionStorage(), window.location.href)
  return isAnalyticsEligible({
    href: window.location.href,
    robots: robotsDirective(),
    webdriver: navigator.webdriver,
    storageAvailable: storageAvailable && sessionQa.available,
    sessionQa: sessionQa.active,
    consent,
  })
}

function tagSelector() {
  return `script[data-legacy-gtm="${GTM_CONTAINER_ID}"]`
}

function denyAnalytics() {
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
  gtag('consent', 'update', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
}

function grantAnalytics() {
  gtag('consent', 'update', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
}

function loadTag(eligible: boolean) {
  if (!shouldAppendGtm({ eligible, scriptAlreadyPresent: Boolean(document.querySelector(tagSelector())) })) return

  // The supplied page values intentionally omit query, fragment, and referrer before a tag can load.
  gtag('set', analyticsConfigPayload(window.location.href))
  gtag('set', { discovery_source: source, ...(piece ? { campaign_piece: piece } : {}) })
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`
  script.dataset.legacyGtm = GTM_CONTAINER_ID
  window.dataLayer?.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' })
  document.head.append(script)
}

function adsEligibility(consent: Consent, storageAvailable: boolean) {
  const sessionQa = readOrMarkQaSession(browserSessionStorage(), window.location.href)
  return isAdsEligible({
    href: window.location.href,
    robots: robotsDirective(),
    webdriver: navigator.webdriver,
    storageAvailable: storageAvailable && sessionQa.available,
    sessionQa: sessionQa.active,
    consent,
    pixelId: META_PIXEL_ID,
    gpc: (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true,
  })
}

function pixelSelector() {
  return 'script[data-legacy-pixel]'
}

function loadPixel(eligible: boolean) {
  if (!shouldAppendPixel({ eligible, scriptAlreadyPresent: Boolean(document.querySelector(pixelSelector())) })) return
  const fbq = window.fbq = window.fbq || function (...args: unknown[]) {
    const stub = window.fbq as unknown as { callMethod?: (...args: unknown[]) => void; queue: unknown[][] }
    if (stub.callMethod) stub.callMethod(...args)
    else stub.queue.push(args)
  }
  if (!window._fbq) window._fbq = fbq
  const runtime = window.fbq as unknown as Record<string, unknown>
  runtime.push = window.fbq
  runtime.loaded = true
  runtime.version = '2.0'
  runtime.queue = []
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  script.dataset.legacyPixel = META_PIXEL_ID
  document.head.append(script)
  window.fbq('init', META_PIXEL_ID)
  window.fbq('track', 'PageView')
}

function trackStudioClick(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest<HTMLElement>('a, button') : null
  if (!link) return
  const action = studioAction(link.getAttribute('href') ?? '')
  if (action) recordAction(action, link)
  else if (link.matches('.guide-keys button, .guide-mode button')) recordAction('session_guide_choice', link)
  else if (link.matches('.budget-hours button')) recordAction('studio_rate_check', link)
  else if (link.matches('.guide-shortcut')) recordAction('session_guide_open', link)
  else if (link.matches('.studio-review')) recordAction('studio_review_open', link)
}

function trackSessionButton() {
  recordAction('session_email_click')
}

type StudioEvent = NonNullable<ReturnType<typeof studioAction>> | 'session_guide_choice' |
  'session_guide_open' | 'studio_rate_check' | 'studio_review_open' | 'studio_email_copy'

function recordAction(action: StudioEvent, target?: HTMLElement) {
  if (!document.querySelector(tagSelector())) return
  const choice = currentChoice()
  if (!eligibility(choice.value, choice.available)) return
  const location = window.location
  const surface = target?.closest('.session-guide') ? 'guide' : target?.closest('.session-budget') ? 'budget'
    : target?.closest('.brand-footer') ? 'footer' : target?.closest('.dock') ? 'dock'
    : target?.closest('.studio-navigation') ? 'nav' : 'page'
  const fields = inquiryFields(location.pathname, target?.dataset ?? {})
  gtag('event', action, {
    ...analyticsConfigPayload(location.href),
    ...fields,
    // Standard GA4 dimensions support aggregate reports without admin edits.
    content_type: fields.service_type || fields.rate_option || fields.session_kind || surface,
    method: fields.guide_mode || surface,
    ...(piece ? { content_group: piece } : {}),
    discovery_source: source,
    ...(piece ? { campaign_piece: piece } : {}),
    link_surface: surface,
    send_to: STUDIO_STREAM,
  })
}

// Preserve the original placement across internal navigation in memory only.
const source = typeof window === 'undefined' ? '' : discoverySource(document.referrer, window.location.search)
const piece = typeof window === 'undefined' ? null : campaignItem(window.location.search)
function trackCopy() {
  recordAction('studio_email_copy')
}

// Email handoffs express contact intent; they are not checkouts or confirmed sessions.
function trackAdsClick(event: MouseEvent) {
  const ads = currentAdsChoice()
  if (!adsEligibility(ads.value, ads.available) || typeof window.fbq !== 'function') return
  const target = event.target instanceof Element ? event.target.closest('a, button') : null
  if (!target) return
  const hook = target.closest('[data-legacy-event]')?.getAttribute('data-legacy-event')
  const href = target.getAttribute('href') || ''
  if (hook === 'booking_start') window.fbq('track', 'Contact')
  else if (hook === 'contact' || href.startsWith('tel:') || href.startsWith('mailto:')) window.fbq('track', 'Contact')
}

const adsOffered = META_PIXEL_ID !== ''

function currentAdsChoice() {
  return readStoredAdsConsent(browserStorage())
}

export default function AnalyticsConsent() {
  // The first client render matches static HTML. Read saved choices after hydration.
  const [open, setOpen] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const returnTarget = useRef<HTMLElement | null>(null)

  const close = () => {
    setOpen(false)
    setStorageError(false)
    returnTarget.current?.focus({ preventScroll: true })
    returnTarget.current = null
  }

  useEffect(() => {
    window.dataLayer = window.dataLayer || []
    window.gtag = gtag
    denyAnalytics()

    const stored = currentChoice()
    // Synchronize browser storage after the hydration paint, keeping the server
    // and initial client trees identical without blocking the opening content.
    const preferenceFrame = requestAnimationFrame(() => setOpen(!stored.available || stored.value === null))
    if (stored.value === 'granted') {
      const eligible = eligibility(stored.value, stored.available)
      if (eligible) {
        grantAnalytics()
        loadTag(eligible)
      }
    }

    const revisit = () => {
      cancelAnimationFrame(preferenceFrame)
      returnTarget.current = document.getElementById('studio-preferences')
      setOpen(true)
      requestAnimationFrame(() => document.getElementById('analytics-options')?.focus({ preventScroll: true }))
    }
    window.addEventListener('legacy:preferences', revisit)
    document.addEventListener('click', trackStudioClick)
    window.addEventListener('legacy:address-copied', trackCopy)
    window.addEventListener('legacy:session-email', trackSessionButton)
    if (adsOffered) {
      const storedAds = currentAdsChoice()
      if (storedAds.value === 'granted') {
        loadPixel(adsEligibility(storedAds.value, storedAds.available))
      }
      document.addEventListener('click', trackAdsClick)
    }
    return () => {
      window.removeEventListener('legacy:preferences', revisit)
      document.removeEventListener('click', trackStudioClick)
      window.removeEventListener('legacy:address-copied', trackCopy)
      window.removeEventListener('legacy:session-email', trackSessionButton)
      cancelAnimationFrame(preferenceFrame)
      if (adsOffered) document.removeEventListener('click', trackAdsClick)
    }
  }, [])

  function choose(next: Exclude<Consent, null>) {
    const storage = browserStorage()
    const previous = readStoredConsent(storage)
    const saved = writeStoredConsent(storage, next)
    if (!saved && next === 'granted') {
      denyAnalytics()
      setStorageError(true)
      return
    }

    const eligible = eligibility(next, true)
    const transition = consentTransition({ previous: previous.value, next, eligible, measurementId: MEASUREMENT_ID })

    if (next === 'granted') {
      if (eligible) {
        delete window[`ga-disable-${STUDIO_STREAM}`]
        grantAnalytics()
        loadTag(eligible)
      } else {
        denyAnalytics()
      }
      close()
      return
    }

    denyAnalytics()
    // Even a read-only storage context must be able to opt out immediately.
    if (!saved) {
      window[`ga-disable-${STUDIO_STREAM}`] = true
      try { storage?.removeItem(CONSENT_KEY) } catch { /* storage is blocked */ }
    }
    const loadedTag = document.querySelector(tagSelector())
    loadedTag?.remove()
    window.dataLayer = []
    if (adsOffered) {
      void writeStoredAdsConsent(storage, 'denied')
      document.querySelector(pixelSelector())?.remove()
    }
    close()

    if (transition === 'disable' && MEASUREMENT_ID) {
      window[`ga-disable-${MEASUREMENT_ID}`] = true
    }
    // A known destination is required for an in-place disable. Preserve the exact URL on a clean runtime reload.
    if (transition === 'reload' && loadedTag && (saved || currentChoice().value !== 'granted')) window.location.reload()
  }

  return (
    <>
      {open && (
        <section role="region" id="analytics-options" aria-label="Analytics preferences" tabIndex={-1}
          onKeyDown={event => { if (event.key === 'Escape' && returnTarget.current) close() }}
          className="fixed bottom-[calc(1rem+var(--dock-h))] right-4 z-[100] max-w-[calc(100vw-2rem)] flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-[#e8dcc5] px-3 py-1.5">
          <p id="analytics-consent-label" className="font-body text-[1rem] leading-5 text-[#342b24]">Allow analytics &amp; cookies?</p>
          {storageError && <p role="status">This browser can’t save your choice. Analytics is off.</p>}
          <div className="flex gap-1" role="group" aria-labelledby="analytics-consent-label">
            <button type="button" onClick={() => choose('granted')} className="min-h-[44px] min-w-[44px] rounded-full bg-[#c99b58] px-3 font-body text-[1rem] font-medium text-[#0b0a08] transition-colors duration-200 motion-reduce:transition-none hover:bg-[#a87638]">Yes</button>
            <button type="button" onClick={() => choose('denied')} className="min-h-[44px] min-w-[44px] rounded-full bg-[#dfd0b6] px-3 font-body text-[1rem] text-[#342b24] transition-colors duration-200 motion-reduce:transition-none hover:bg-[#c9b99d]">No</button>
          </div>
        </section>
      )}
    </>
  )
}
