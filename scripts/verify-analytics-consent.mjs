import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import { pathToFileURL } from 'node:url'

const execFileAsync = promisify(execFile)
const output = await mkdtemp(path.join(tmpdir(), 'legacy-analytics-'))
try {
  await execFileAsync(process.execPath, [
    'node_modules/typescript/bin/tsc',
    'src/lib/analytics-gate.ts',
    '--target', 'ES2022', '--module', 'NodeNext', '--moduleResolution', 'NodeNext',
    '--outDir', output, '--skipLibCheck',
  ])
  const gate = await import(pathToFileURL(path.join(output, 'analytics-gate.js')).href)
  const future = 'https://legacymusicgroup.com/services?email=person@example.com#book'
  const original = new URL(future).href
  const base = { robots: 'index, follow', webdriver: false, storageAvailable: true, sessionQa: false, consent: 'granted' }

  assert.equal(gate.isAnalyticsEligible({ ...base, href: future }), true, 'verified future public route may load after grant')
  assert.equal(gate.isAnalyticsEligible({ ...base, href: future.replace('https:', 'http:') }), false, 'HTTP never loads')
  assert.equal(gate.isAnalyticsEligible({ ...base, href: 'https://legacy-music-group.netlify.app/?qa=1' }), false, 'current preview never loads')
  assert.equal(gate.isAnalyticsEligible({ ...base, href: 'https://legacymusicgroup.com/services?qa=1' }), false, 'QA sessions never load')
  assert.equal(gate.isAnalyticsEligible({ ...base, href: 'https://legacymusicgroup.com/services', sessionQa: true }), false, 'persisted QA sessions stay blocked after navigation')
  assert.equal(gate.isAnalyticsEligible({ ...base, href: 'https://legacymusicgroup.com/engineers/1' }), false, 'held routes never load')
  assert.equal(gate.isAnalyticsEligible({ ...base, href: future, robots: 'noindex, nofollow' }), false, 'noindex never loads')
  assert.equal(gate.isAnalyticsEligible({ ...base, href: future, webdriver: true }), false, 'webdriver never loads')
  assert.equal(gate.isAnalyticsEligible({ ...base, href: future, storageAvailable: false }), false, 'storage failures fail closed')

  const { publicRoutes, privateRoutes } = await import('../tests/browser/public-routes.mjs')
  assert.deepEqual(privateRoutes, ['/booking/confirmation', '/studio-admin'])
  for (const route of privateRoutes) {
    for (const suffix of ['', '/', '?session_id=fixture-only']) {
      const href = 'https://legacymusicgroup.com' + route + suffix
      assert.equal(gate.isAnalyticsEligible({ ...base, href }), false, 'private pages stay private after consent')
    }
    assert.match(await readFile('dist' + route + '/index.html', 'utf8'), /name="robots" content="noindex/)
    assert.ok(!(await readFile('dist/sitemap.xml','utf8')).includes(route))
  }
  assert.ok(publicRoutes.includes('/services/voiceover'))
  for (const route of publicRoutes) {
    for (const path of new Set([route, route === '/' ? route : route + '/'])) {
      const href = 'https://legacymusicgroup.com' + path
      assert.ok(gate.isAnalyticsEligible({ ...base, href }), path)
      assert.equal(gate.isAnalyticsEligible({ ...base, href, consent: 'denied' }), false)
    }
  }
  for (const path of ['/services/unlisted', '/booking/confirmation', '/studio-admin', '/api/test', '/music//']) {
    assert.equal(gate.isAnalyticsEligible({ ...base, href: 'https://legacymusicgroup.com' + path }), false)
  }
  assert.equal(gate.studioAction('mailto:mz@legacymusicgroup.com?subject=Private'), 'session_email_click')
  assert.equal(gate.studioAction('mailto:other@example.org'), null)
  assert.equal(gate.studioAction('https://maps.apple.com/?daddr=test'), 'directions_click')
  assert.equal(gate.studioAction('https://www.google.com/maps?cid=1'), 'directions_click')
  assert.equal(gate.studioAction('https://www.google.com/maps/reviews'), null)
  assert.equal(gate.discoverySource('https://chatgpt.com/c/private'), 'chatgpt.com')
  assert.equal(gate.discoverySource('https://www.google.com/search?q=private'), 'google.com')
  assert.equal(gate.discoverySource('https://notgoogle.com/'), 'other')
  assert.equal(gate.discoverySource(''), 'unattributed')
  assert.equal(gate.discoverySource('', '?via=google-maps&email=private'), 'google-maps')
  assert.equal(gate.discoverySource('', '?via=unknown@example.com'), 'unattributed')
  assert.equal(gate.discoverySource('', '?via=apple-maps&via=bing-maps'), 'unattributed')
  assert.equal(gate.discoverySource('https://chatgpt.com/', '?via=arbitrary'), 'chatgpt.com')
  assert.equal(gate.campaignItem('?piece=lmg-39&name=sensitive'), 'lmg-39')
  for (const tag of ['?piece=lmg-00', '?piece=lmg-40', '?piece=personal', '?piece=lmg-01&piece=lmg-02']) assert.equal(gate.campaignItem(tag), null)
  assert.deepEqual(gate.inquiryFields('/services/voiceover', {}), { service_type: 'voiceover' })
  assert.deepEqual(gate.inquiryFields('/book', { session:'voice', mode:'first' }), { session_kind:'voice', guide_mode:'first' })
  assert.deepEqual(gate.inquiryFields('/pricing', { rate:'hourly', hours:'5' }), { rate_option:'hourly', time_block:'5plus' })
  assert.deepEqual(gate.inquiryFields('/services/sensitive', { session:'text', mode:'free text', rate:'email', hours:'99' }), {})
  const payload = gate.analyticsConfigPayload(future)
  assert.deepEqual(payload, { page_location: 'https://legacymusicgroup.com/services', page_path: '/services', page_referrer: '' }, 'payload omits query, hash, and referrer')
  assert.equal(new URL(future).href, original, 'payload construction never changes visitor URL or hash')

  const sessionStore = new Map()
  const sessionStorage = { getItem(key) { return sessionStore.get(key) ?? null }, setItem(key, value) { sessionStore.set(key, value) } }
  assert.deepEqual(gate.readOrMarkQaSession(sessionStorage, 'https://legacymusicgroup.com/services?qa=1'), { available: true, active: true }, 'QA query marks this session')
  assert.deepEqual(gate.readOrMarkQaSession(sessionStorage, 'https://legacymusicgroup.com/services'), { available: true, active: true }, 'controller session guard survives navigation without a query')

  const throwingStorage = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }
  assert.deepEqual(gate.readStoredConsent(throwingStorage), { available: false, value: null }, 'read failure fails closed')
  assert.deepEqual(gate.readOrMarkQaSession(throwingStorage, 'https://legacymusicgroup.com/services'), { available: false, active: true }, 'session getter failure fails closed')
  assert.equal(gate.writeStoredConsent(throwingStorage, 'granted'), false, 'write failure fails closed')
  assert.equal(gate.shouldAppendGtm({ eligible: true, scriptAlreadyPresent: false }), true)
  assert.equal(gate.shouldAppendGtm({ eligible: true, scriptAlreadyPresent: true }), false, 'duplicate loader blocked')
  assert.equal(gate.consentTransition({ previous: null, next: 'denied', eligible: false, measurementId: null }), 'deny')
  assert.equal(gate.consentTransition({ previous: 'denied', next: 'granted', eligible: true, measurementId: null }), 'load', 'deny then grant loads only when eligible')
  assert.equal(gate.consentTransition({ previous: 'granted', next: 'granted', eligible: false, measurementId: null }), 'hold', 'saved grant on preview stays dormant')
  assert.equal(gate.consentTransition({ previous: 'granted', next: 'denied', eligible: true, measurementId: null }), 'reload', 'revoke safely clears unknown destination runtime')
  assert.equal(gate.consentTransition({ previous: 'granted', next: 'denied', eligible: true, measurementId: 'G-VERIFIED' }), 'disable')

  assert.equal(gate.isValidAdsPixelId('1234567890'), true, 'numeric pixel ID validates')
  assert.equal(gate.isValidAdsPixelId(''), false, 'empty pixel ID never loads')
  assert.equal(gate.isValidAdsPixelId('abc'), false, 'non-numeric pixel ID is rejected')
  const adsBase = { ...base, pixelId: '1234567890', gpc: false }
  assert.equal(gate.isAdsEligible({ ...adsBase, href: future }), true, 'granted ads consent on a verified future route may load')
  assert.equal(gate.isAdsEligible({ ...adsBase, href: future, pixelId: '' }), false, 'empty pixel ID never loads')
  assert.equal(gate.isAdsEligible({ ...adsBase, href: future, gpc: true }), false, 'Global Privacy Control never loads')
  assert.equal(gate.isAdsEligible({ ...adsBase, href: 'https://legacy-music-group.netlify.app/' }), false, 'current preview never loads the pixel')
  assert.equal(gate.isAdsEligible({ ...adsBase, href: future, consent: 'denied' }), false, 'denied ads consent never loads')
  assert.equal(gate.shouldAppendPixel({ eligible: true, scriptAlreadyPresent: false }), true)
  assert.equal(gate.shouldAppendPixel({ eligible: true, scriptAlreadyPresent: true }), false, 'duplicate pixel blocked')
  assert.equal(gate.writeStoredAdsConsent(throwingStorage, 'granted'), false, 'ads write failure fails closed')

  const component = await readFile('src/components/AnalyticsConsent.tsx', 'utf8')
  assert.match(component, /function gtag\([^)]*\)[\s\S]*?push\(arguments\)/, 'official arguments-object transport')
  assert.doesNotMatch(component, /removeQueryAndHash|replaceState|location\.replace/, 'visitor URL is never rewritten')
  assert.match(component, /gtag\('set', analyticsConfigPayload\(window\.location\.href\)\)/, 'sanitized payload is queued before tag load')
  assert.match(component, /if \(eligible\) \{[\s\S]*?grantAnalytics\(\)[\s\S]*?loadTag\(eligible\)/, 'controller only grants transport after eligibility')
  assert.match(component, /VITE_META_PIXEL_ID/, 'pixel ID must come from the environment, never hard-coded')
  assert.match(component, /connect\.facebook\.net\/en_US\/fbevents\.js/, 'controller loads the Meta transport')
  assert.match(component, /booking_start.*'Contact'/s, 'email booking intent translates to Contact')
  assert.match(component, /writeStoredAdsConsent\(storage, 'denied'\)/, 'declining analytics also withdraws stored ads measurement')
  const quickbook = await readFile('src/components/Quickbook.tsx', 'utf8')
  assert.match(quickbook, /data-legacy-event="booking_start"/, 'native booking entry carries the consent-gated measurement hook')
  console.log('analytics consent gates: passed')
} finally {
  await rm(output, { recursive: true, force: true })
}
