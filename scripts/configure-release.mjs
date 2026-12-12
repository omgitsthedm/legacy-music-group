import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const PREVIEW_ORIGIN = 'https://legacy-music-group.netlify.app'
const PRODUCTION_ORIGIN = 'https://legacymusicgroup.com'
const production = process.env.RELEASE_MODE === 'production'

const siteOrigin = production ? PRODUCTION_ORIGIN : PREVIEW_ORIGIN

const dist = path.resolve('dist')
async function replaceFile(file, transform) {
  const target = path.join(dist, file)
  await writeFile(target, transform(await readFile(target, 'utf8')))
}

await replaceFile('index.html', (html) => html.replaceAll('__SITE_ORIGIN__', siteOrigin).replace('content="noindex, nofollow"', `content="${production ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' : 'noindex, nofollow'}"`))
await replaceFile('robots.txt', (text) => text.replaceAll('__SITE_ORIGIN__', siteOrigin))
await replaceFile('llms.txt', (text) => text.replaceAll('__SITE_ORIGIN__', siteOrigin))
await replaceFile('_headers', (text) => {
  const template = 'X-Robots-Tag: noindex, nofollow'
  if (text.split(template).length !== 2) throw new Error('Expected one default robots header in the build.')
  return production
    ? text.replace(template, 'X-Robots-Tag: index, follow, max-image-preview:large')
    : text
})
console.log(`release configuration: ${production ? 'production' : 'preview'}; site ${siteOrigin}`)
