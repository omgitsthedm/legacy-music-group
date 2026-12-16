/**
 * Launch-ready sitemap, written after `vite build` + `prerender-meta.mjs`.
 *
 * Preview sitemaps stay empty. Domain builds use the static route documents.
 *   npm run build                    # preview: empty sitemap (current state)
 *   RELEASE_MODE=production APPROVED_SITE_ID=... npm run build
 */
import { createProof } from './indexnow.mjs'
import { privatePages } from './private-pages.mjs'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const production = process.env.RELEASE_MODE === 'production'
const site = production ? 'https://legacymusicgroup.com' : 'https://legacy-music-group.netlify.app'
const dist = join(process.cwd(), 'dist')
const indexable = production

const EMPTY =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n'

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (name === 'index.html') out.push(p)
  }
  return out
}

if (!indexable) {
  writeFileSync(join(dist, 'sitemap.xml'), EMPTY)
  console.log('sitemap: preview (empty, noindex state preserved)')
} else {
  const urls = walk(dist)
    .map((p) => `/${relative(dist, p).replace(/index\.html$/, '').split(sep).join('/')}`)
    .filter((route) => route !== '/404/' && !privatePages.has(route.slice(1, -1)))
    // Match each page's canonical URL, which has no trailing slash.
    .map((route) => (route === '/' ? route : route.replace(/\/$/, '')))
    .sort((a, b) => a.localeCompare(b))
  createProof(dist)
  // Only redirect public HTML on the production alias. Keep APIs and previews independent.
  const redirects = join(dist, '_redirects')
  const alias = 'https://legacy-music-group.netlify.app'
  const rules = urls.map(route => [alias + route, site + route, '301!'].join(' ')).join('\n')
  writeFileSync(redirects, rules + '\n' + readFileSync(redirects, 'utf8'))
  const body = urls.map((route) => `  <url><loc>${site}${route}</loc></url>`).join('\n')
  writeFileSync(
    join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
  )
  console.log(`sitemap: indexable build (${urls.length} URLs)`)
}
