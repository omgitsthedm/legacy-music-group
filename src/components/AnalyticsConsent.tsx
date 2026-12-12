import { useEffect, useState } from 'react'
import {
  analyticsConfigPayload,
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
// The repository confirms this container only. A GA measurement ID has not been verified.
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
  const fbq = window.fbq = window.fbq || function () {
    const stub = window.fbq as unknown as { q?: unknown[][] }
    // eslint-disable-next-line prefer-rest-params -- Meta requires the native arguments object here.
    ;(stub.q = stub.q || []).push(Array.from(arguments))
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

// Email handoffs express contact intent; they are not checkouts or confirmed sessions.
function trackAdsClick(event: MouseEvent) {
  if (typeof window.fbq !== 'function') return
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

    if (adsOffered) {
      const storedAds = currentAdsChoice()
      if (storedAds.value === 'granted') {
        loadPixel(adsEligibility(storedAds.value, storedAds.available))
      }
      document.addEventListener('click', trackAdsClick)
    }
    return () => {
      cancelAnimationFrame(preferenceFrame)
      if (adsOffered) document.removeEventListener('click', trackAdsClick)
    }
  }, [])

  function choose(next: Exclude<Consent, null>) {
    const storage = browserStorage()
    const previous = readStoredConsent(storage)
    if (!writeStoredConsent(storage, next)) {
      denyAnalytics()
      setOpen(true)
      return
    }

    const eligible = eligibility(next, true)
    const transition = consentTransition({ previous: previous.value, next, eligible, measurementId: MEASUREMENT_ID })

    if (next === 'granted') {
      if (eligible) {
        grantAnalytics()
        loadTag(eligible)
      } else {
        denyAnalytics()
      }
      setOpen(false)
      return
    }

    denyAnalytics()
    const loadedTag = document.querySelector(tagSelector())
    loadedTag?.remove()
    window.dataLayer = []
    if (adsOffered) {
      void writeStoredAdsConsent(storage, 'denied')
      document.querySelector(pixelSelector())?.remove()
    }
    setOpen(false)

    if (transition === 'disable' && MEASUREMENT_ID) {
      window[`ga-disable-${MEASUREMENT_ID}`] = true
    }
    // A known destination is required for an in-place disable. Preserve the exact URL on a clean runtime reload.
    if (transition === 'reload' && loadedTag) window.location.reload()
  }

  return (
    <>
      {open && (
        <section role="region" aria-label="Analytics preferences" className="fixed bottom-[calc(1rem+var(--dock-h))] right-4 z-[100] max-w-[calc(100vw-2rem)] flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-[#e8dcc5] px-3 py-1.5 shadow-[0_12px_30px_rgba(0,0,0,0.36)]">
          <p id="analytics-consent-label" className="font-body text-[1rem] leading-5 text-[#342b24]">Allow analytics &amp; cookies?</p>
          <div className="flex gap-1" role="group" aria-labelledby="analytics-consent-label">
            <button type="button" onClick={() => choose('granted')} className="min-h-[44px] min-w-[44px] rounded-full bg-[#c99b58] px-3 font-body text-[1rem] font-medium text-[#0b0a08] transition-colors duration-200 motion-reduce:transition-none hover:bg-[#a87638]">Yes</button>
            <button type="button" onClick={() => choose('denied')} className="min-h-[44px] min-w-[44px] rounded-full bg-[#dfd0b6] px-3 font-body text-[1rem] text-[#342b24] transition-colors duration-200 motion-reduce:transition-none hover:bg-[#c9b99d]">No</button>
          </div>
        </section>
      )}
      {!open && <button type="button" onClick={() => setOpen(true)} className="consent-chip fixed bottom-[calc(1rem+var(--dock-h))] right-4 z-[99] min-h-[40px] rounded-full bg-[#e8dcc5] px-3 font-body text-[1rem] text-[#655442] shadow-[0_8px_20px_rgba(0,0,0,0.28)] transition-colors duration-200 motion-reduce:transition-none hover:text-[#342b24]">Analytics</button>}
    </>
  )
}
