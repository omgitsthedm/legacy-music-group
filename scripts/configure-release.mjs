import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const PREVIEW_ORIGIN = 'https://legacy-music-group.netlify.app'
const PRODUCTION_ORIGIN = 'https://legacymusicgroup.com'
const production = process.env.RELEASE_MODE === 'production'

function validOrigin(value, name) {
  let url
  try { url = new URL(value) } catch { throw new Error(`${name} must be an absolute HTTPS origin`) }
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash) throw new Error(`${name} must be an absolute HTTPS origin without a path, query, or hash`)
  return url.origin
}

const siteOrigin = production ? PRODUCTION_ORIGIN : PREVIEW_ORIGIN
const backendOrigin = production ? validOrigin(process.env.LEGACY_BACKEND_ORIGIN || '', 'LEGACY_BACKEND_ORIGIN') : PRODUCTION_ORIGIN
if (production && backendOrigin === siteOrigin) throw new Error('LEGACY_BACKEND_ORIGIN must be a separate WordPress/Bookly origin so intake links cannot loop after cutover')

const dist = path.resolve('dist')
async function replaceFile(file, transform) {
  const target = path.join(dist, file)
  await writeFile(target, transform(await readFile(target, 'utf8')))
}

await replaceFile('index.html', (html) => html.replaceAll('__SITE_ORIGIN__', siteOrigin).replace('content="noindex, nofollow"', `content="${production ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' : 'noindex, nofollow'}"`))
await replaceFile('robots.txt', (text) => text.replaceAll('__SITE_ORIGIN__', siteOrigin))
await replaceFile('llms.txt', (text) => text.replaceAll('__SITE_ORIGIN__', siteOrigin).replaceAll('__LEGACY_BACKEND_ORIGIN__', backendOrigin))
await replaceFile('_redirects', (text) => text.replaceAll('__LEGACY_BACKEND_ORIGIN__', backendOrigin))
await replaceFile('_headers', (text) => text.replace('X-Robots-Tag: noindex, nofollow', `X-Robots-Tag: ${production ? 'index, follow' : 'noindex, nofollow'}`))
console.log(`release configuration: ${production ? 'production' : 'preview'}; site ${siteOrigin}; backend ${backendOrigin}`)
