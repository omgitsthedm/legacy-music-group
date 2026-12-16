import { access, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import ts from 'typescript'
import { privatePages } from './private-pages.mjs'

const moduleCode = ts.transpileModule(await readFile('src/lib/data.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText
const data = await import('data:text/javascript;base64,' + Buffer.from(moduleCode).toString('base64'))

const production = process.env.RELEASE_MODE === 'production'
const site = production ? 'https://legacymusicgroup.com' : 'https://legacy-music-group.netlify.app'
const dist = path.resolve('dist')
const source = await readFile(path.join(dist, 'index.html'), 'utf8')

const fixedRoutes = [
  ['music', 'Music Recording in Dallas', 'Vocal tracking, instrument recording, production and mixing in Deep Ellum, Dallas.'],
  ['spoken-word', 'Spoken Word Recording in Dallas', 'Narration, voiceover and podcast recording in Dallas. Session inquiries for audiobooks, commercials and voice for film and television.'],
  ['studio', 'The Studio', 'Inside Legacy Music Group: Control Room A, the B Room, the ISO booth and the lounge at 2815 Main St in Deep Ellum, Dallas.'],
  ['services', 'Recording Studio Services', 'Recording, mixing, mastering, podcasts, voiceover and artist development services in Deep Ellum, Dallas.'],
  ['gear', 'Studio Gear', 'Explore the recording, monitoring and production tools available at Legacy Music Group in Deep Ellum.'],
  ['pricing', 'Studio Pricing', 'Published recording session rates and project options for Legacy Music Group in Dallas.'],
  ['blog', 'The Legacy Journal', 'Practical notes on recording, mixing, mastering, and planning your next Dallas studio session.'],
  ['reviews', 'Client Reviews', 'Read selected client feedback published on Legacy Music Group’s website.'],
  ['events', 'Studio Updates', 'Check Legacy’s current social posts for studio news and confirmed event details.'],
  ['contact', 'Contact the Studio', 'Email the studio at mz@legacymusicgroup.com about sessions at Legacy Music Group in Dallas.'],
  ['book', 'Book a Session', 'Email the studio at mz@legacymusicgroup.com to arrange a studio session at Legacy Music Group in Dallas.'],
  ['faq', 'Recording Studio FAQ', 'Straight answers about sessions, rates, location, gear and booking at Legacy Music Group.'],
  ['policies', 'Studio Policies', 'Read the current studio policy information published by Legacy Music Group.'],
  ['privacy', 'Privacy', 'Read the Legacy Music Group website privacy notice.'],
  ['terms', 'Terms', 'Read the Legacy Music Group website terms.'],
]

const serviceRoutes = data.services.map(s => [`services/${s.slug}`, s.name, `${s.name} at Legacy Music Group in Deep Ellum. ${s.oneLiner}`])
const neighborhoodRoutes = data.neighborhoods.map(p => [`neighborhoods/${p.slug}`, `Recording Studio Near ${p.name}`, `Recording for artists from ${p.fullName} at Legacy Music Group in Deep Ellum, Dallas. Plan your session at 2815 Main St, Suite A.`])
const blogRoutes = data.blogPosts.map(b => [`blog/${b.slug}`, b.title, b.excerpt])

// Each inner page's chunk and opening photograph, hinted from its static document so
// the browser fetches them with the main bundle instead of after it.
const assetFiles = await readdir(path.join(dist, 'assets'))
const chunkFor = (name) => assetFiles.find((f) => f.startsWith(`${name}-`) && f.endsWith('.js'))
const openerImage = {
  music: 'editorial/b-room-instruments-1280.webp',
  'spoken-word': 'editorial/vocal-booth-door-1280.webp',
  studio: 'editorial/control-room-day-1280.webp',
  services: 'iso-booth-mic.webp',
  gear: 'detail-faders.webp',
  pricing: 'detail-faders.webp',
  blog: 'control-room-night.webp',
  reviews: 'editorial/lounge-wide-1280.webp',
  events: 'editorial/lounge-wide-1280.webp',
  contact: 'editorial/control-room-day-1280.webp',
  policies: 'control-room-a.webp',
}
const chunkName = { music: 'Sessions', 'spoken-word': 'Sessions', studio: 'Studio', services: 'Services', gear: 'Gear', pricing: 'Pricing', blog: 'Blog', reviews: 'Reviews', events: 'Events', contact: 'Contact', book: 'Booking', faq: 'FAQ', policies: 'Policies', privacy: 'Privacy', terms: 'Terms' }
function routeHints(route) {
  const hints = []
  const chunk = chunkName[route] && chunkFor(chunkName[route])
  if (chunk) hints.push(`<link rel="modulepreload" href="/assets/${chunk}" />`)
  if (openerImage[route]) {
    const photo = openerImage[route]
    const responsive = ['music','spoken-word'].includes(route) ? ` imagesrcset="/images/${photo.replace('-1280','-640')} 640w, /images/${photo} 1280w, /images/${photo.replace('-1280','-1920')} 1920w" imagesizes="(min-width: 900px) 56vw, 100vw"` : ''
    hints.push(`<link rel="preload" as="image" href="/images/${photo}"${responsive} fetchpriority="high" />`)
  }
  return hints.map((h) => `    ${h}\n`).join('')
}

const routes = [
  ...fixedRoutes,
  ...serviceRoutes,
  ...neighborhoodRoutes,
  ...blogRoutes,
]

const escapeHtml = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

async function assertRootAbsoluteAssets(html, destination) {
  const assetUrls = [...html.matchAll(/(?:href|src)="([^"]*\/assets\/[^\"]+)"/g)].map((match) => match[1])
  const relativeUrls = [...html.matchAll(/(?:href|src)="\.\/([^"]+)"/g)].map((match) => match[1])
  const rootStaticUrls = ['/favicon.ico', '/icon-32.png', '/icon-180.png', '/site.webmanifest']

  if (
    assetUrls.length === 0 ||
    assetUrls.some((url) => !url.startsWith('/assets/')) ||
    relativeUrls.length > 0 ||
    rootStaticUrls.some((url) => !html.includes(`\"${url}\"`))
  ) {
    throw new Error(`Generated ${destination} must use root-absolute static URLs.`)
  }

  await Promise.all(
    [...assetUrls, ...rootStaticUrls].map((url) => access(path.join(dist, url.slice(1)))),
  )
}

async function setMeta(html, route, title, description, noindex = true) {
  const fullTitle = `${title} | Legacy Music Group`
  const url = `${site}/${route}`
  const safeTitle = escapeHtml(fullTitle)
  const safeDescription = escapeHtml(description)
  // Match the first paint to the route's usePageColor before JavaScript runs.
  const openingColor = route === 'spoken-word' ? '#e8d8bc'
    : /^(contact|reviews)$/.test(route) ? '#e7d4b1'
    : /^(events|services|engineers(?:\/.*)?)$/.test(route) ? '#d5d6bd'
    : /^(blog|faq|policies|privacy|terms|services\/.+|neighborhoods\/.+)$/.test(route) ? '#e1d5bd'
    : '#f1e5cd'
  const robots = noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

  const output = html
    .replace(/(<html[^>]*\sstyle=")[^"]*(")/, `$1--page:${openingColor};background-color:${openingColor}$2`)
    .replace(/(<meta\s+name="theme-color"\s+content=")[^"]*(")/, `$1${openingColor}$2`)
    // Vite's `base: './'` is correct for the root document but breaks static
    // metadata documents served from deep routes such as `/events/`.
    .replaceAll('./assets/', '/assets/')
    .replaceAll('./favicon.ico', '/favicon.ico')
    .replaceAll('./icon-32.png', '/icon-32.png')
    .replaceAll('./icon-180.png', '/icon-180.png')
    .replaceAll('./site.webmanifest', '/site.webmanifest')
    .replaceAll('./fonts/', '/fonts/')
    // The home photograph is preloaded for `/` only; other routes open on different pictures.
    .replace(/\s*<link rel="preload" as="image"[^>]*>/g, '')
    .replace('</head>', `${routeHints(route)}</head>`)
    .replace(/<title>.*?<\/title>/, () => `<title>${safeTitle}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, (_, start, end) => start + safeDescription + end)
    .replace(/(<meta\s+name="robots"\s+content=")[^"]*(")/, `$1${robots}$2`)
    .replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, (_, start, end) => start + safeTitle + end)
    .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, (_, start, end) => start + safeDescription + end)
    .replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/, (_, start, end) => start + safeTitle + end)
    .replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, (_, start, end) => start + safeDescription + end)

  await assertRootAbsoluteAssets(output, `/${route}`)
  return output
}

// The client router also needs a real document for direct staff and return links.
const documents = [...routes, ...Array.from(privatePages, ([route, meta]) => [route, ...meta])]
for (const [route, title, description] of documents) {
  const target = path.join(dist, route)
  await mkdir(target, { recursive: true })
  await writeFile(path.join(target, 'index.html'), await setMeta(source, route, title, description, !production || privatePages.has(route)))
}

const privateHeaders = [...privatePages.keys()].flatMap(route => [route, route + '/', route + '/index.html'])
  .map(route => '/' + route + '\n  X-Robots-Tag: noindex, nofollow, noarchive\n  Cache-Control: private, no-store\n  Referrer-Policy: no-referrer')
const headersPath = path.join(dist, '_headers')
await writeFile(headersPath, (await readFile(headersPath, 'utf8')).trimEnd() + '\n\n' + privateHeaders.join('\n\n') + '\n')

await writeFile(
  path.join(dist, '404.html'),
  await setMeta(source, '404', 'Page Not Found', 'The requested page could not be found.', true),
)

// Canonical URLs, structured data and in-app links all use the no-slash form
// (`/studio`). Netlify otherwise answers that form with a 301 to `/studio/`, so a
// page's canonical would point at a redirect. Serve each document at its
// canonical address directly; the forced rules sit above the 404 catch-all.
const catchAll = '/*    /404.html   404'
const redirectsPath = path.join(dist, '_redirects')
const redirects = await readFile(redirectsPath, 'utf8')
if (!redirects.includes(catchAll)) throw new Error('dist/_redirects is missing the 404 catch-all rule.')
const canonicalRules = documents.map(([route]) => `/${route}    /${route}/index.html    200!`).join('\n')
await writeFile(
  redirectsPath,
  redirects.replace(catchAll, `# Prerendered documents at their canonical, no-slash addresses (generated).\n${canonicalRules}\n\n${catchAll}`),
)

console.log(`Generated metadata-first HTML for ${routes.length} public routes, ${privatePages.size} private routes and 404.`)
