import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const siteId = 'd04515bf-0eb2-45ae-b71b-2a08dc92391a'
const root = fileURLToPath(new URL('../', import.meta.url))
const readDist = (name) => readFileSync(new URL(`../dist/${name}`, import.meta.url), 'utf8')
const release = JSON.parse(readDist('release.json'))
const revision = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim()
assert.equal(release.siteId, siteId)
assert.equal(release.previewOnly, false, 'Build Legacy in production mode before publishing.')
assert.equal(release.sourceRevision, revision, 'Rebuild from the current revision before publishing.')
// Only the employee sign-in and booking return documents may opt out of indexing.
const robots = []
let route = ''
for (const line of readDist('_headers').split(/\r?\n/)) {
  if (line.startsWith('/')) route = line.trim()
  const value = line.match(/^\s*X-Robots-Tag:\s*(.+)$/i)
  if (value) robots.push([route, value[1].trim()])
}
const expected = [['/*', 'index, follow, max-image-preview:large']]
for (const page of ['/studio-admin', '/booking/confirmation']) {
  for (const suffix of ['', '/', '/index.html']) {
    expected.push([page + suffix, 'noindex, nofollow, noarchive'])
  }
}
assert.deepEqual(robots, expected, 'Unexpected production robots policy.')

const args = process.argv.slice(2)
if (args.length === 1 && args[0] === '--check') {
  console.log(`Verified production artifact ${release.contentSha256} for ${siteId}`)
} else {
  assert.equal(args.length, 0, 'The production publisher always uses this checkout and its dist directory.')
  // Netlify merges the checkout's header rules with the upload's. Both must come from this build.
  execFileSync('netlify', ['deploy', '--prod', '--no-build', '--site', siteId, '--dir', 'dist',
    '--message', `Legacy production ${revision.slice(0, 12)}`, '--json'], {cwd: root, stdio: 'inherit'})
}
