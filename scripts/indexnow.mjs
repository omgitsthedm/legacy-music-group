// The public proof file is emitted only in the domain build. No network on build or dry run.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const origin = 'https://legacymusicgroup.com'
export function createProof(dist) {
  // Stable, deliberately public IndexNow identifier.
  const proof = 'e336059526e5475db6d2e7dbb5f1e646'
  writeFileSync(dist + '/' + proof + '.txt', proof)
}
async function notify(paths) {
  const { siteId, previewOnly } = JSON.parse(readFileSync('dist/release.json', 'utf8'))
  if (siteId !== 'd04515bf-0eb2-45ae-b71b-2a08dc92391a' || previewOnly !== false) throw Error('A Legacy production build is required')
  const send = paths[0] === '--submit'
  if (send) paths.shift()
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
  const urlList = [...new Set(paths)].map(path => {
    if (!path.startsWith('/') || !sitemap.includes('<loc>' + origin + path + '</loc>')) throw Error('Only canonical public paths in the sitemap are eligible')
    return origin + path
  })
  if (!urlList.length) throw Error('Pass changed page paths')
  if (!send) return console.log('Dry run only', urlList)
  const { readdirSync } = await import('node:fs')
  const files = readdirSync('dist').filter(f => /^[a-f0-9]{32}\.txt$/.test(f))
  if (files.length !== 1) throw Error('Missing or ambiguous proof')
  const key = files[0].slice(0, -4)
  const keyLocation = origin + '/' + files[0]
  const check = await fetch(keyLocation, { redirect: 'error', signal: AbortSignal.timeout(10000) })
  if (!check.ok || (await check.text()).trim() !== key) throw Error('Live build does not match this release')
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(origin).hostname, key, keyLocation, urlList }),
  })
  if (!r.ok) throw Error('IndexNow HTTP ' + r.status)
  console.log('Submission response', r.status, urlList.length, 'URLs. Indexing unconfirmed.')
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await notify(process.argv.slice(2))
