import { build } from 'vite'
import { privatePages } from './private-pages.mjs'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

// Render the real route components at build time. No browser, API calls or hosted worker.
const dist = path.resolve('dist')
const origin = process.env.RELEASE_MODE === 'production' ? 'https://legacymusicgroup.com' : 'https://legacy-music-group.netlify.app'
const escape = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const files = []
async function discover(dir) {
  for (const e of await readdir(dir,{withFileTypes:true})) {
    const f=path.join(dir,e.name)
    if(e.isDirectory()) { if(!['assets','images','fonts','materials'].includes(e.name)) await discover(f) }
    else if(e.name==='index.html'||e.name==='404.html') files.push(f)
  }
}
await discover(dist)
await build({ publicDir:false, logLevel:'error', build:{ ssr:'src/entry-server.tsx', outDir:'.legacy-ssr', emptyOutDir:true } })
{
  const { render } = await import(path.resolve('.legacy-ssr/entry-server.js'))
  for(const file of files) {
    const relative=path.relative(dist,file)
    const route=relative==='404.html'?'/404':relative==='index.html'?'/':'/'+relative.replace(/\/index\.html$/,'')
    // Render these shells on the client so no account state or assumed
    // transaction outcome can be included in the generated HTML.
    if (privatePages.has(route.slice(1))) continue
    const {html,seo,page}=await render(route)
    let doc=await readFile(file,'utf8')
    const title=seo.title==='Legacy Music Group'?seo.title:`${seo.title} | Legacy Music Group`
    const url=origin+(seo.path||'/')
    // React emits accurate image hints from the rendered components. Discard
    // metadata-only hints so obsolete sizes never download a second variant.
    doc=doc.replace(/<link\b(?=[^>]*\brel="preload")(?=[^>]*\bas="image")[^>]*>/gi,'')
    doc=doc.replace(/<!--legacy-app:start-->[\s\S]*?<!--legacy-app:end-->/,() => `<div id="root" data-prerendered="true">${html}</div>`)
      .replace(/<title>.*?<\/title>/,() => `<title>${escape(title)}</title>`)
    if (route === '/' || route.startsWith('/services/')) {
      // Match the first room before hydration, including mobile browser chrome.
      const tone = html.match(/data-scene-color="(#[a-f0-9]{6})"/i)?.[1]
      if (tone) doc = doc.replace(/(<html[^>]* style=")[^"]*(")/, `$1--page:${tone};background-color:${tone}$2`)
        .replace(/(<meta name="theme-color" content=")[^"]*(")/, `$1${tone}$2`)
    }
    // Preserve React's srcset + sizes pair verbatim so prerender and hydration
    // choose one matching request. Give the lead image an early start on every route.
    const hint = html.match(/<link rel="preload" as="image"[^>]*fetchPriority="high"[^>]*>/i)?.[0]
    if (hint && doc.includes('<link rel="preload" as="font"')) {
      doc = doc.replace(hint, '').replace(/<link rel="preload" as="font"/, tag => hint + '\n    ' + tag)
    }
    // Prioritize the print layout over JavaScript. Keep the module graph warm
    // for hydration without competing with the first photograph and type.
    const styles = [...doc.matchAll(/<link rel="stylesheet" [^>]+>/g)].map(match => match[0])
    if (styles.length && doc.includes('<link rel="preload"')) {
      for (const link of styles) doc = doc.replace(link, '')
      doc = doc.replace('<link rel="preload"', tag => styles.join('\n    ') + '\n    ' + tag)
        .replaceAll('rel="modulepreload"', 'rel="modulepreload" fetchpriority="low"')
    }
    for(const [attribute,key,value] of [
      ['name','description',seo.description],['property','og:title',title],['property','og:description',seo.description],
      ['property','og:url',url],['name','twitter:title',title],['name','twitter:description',seo.description],
      ['property','og:image:alt',title],['name','twitter:image:alt',title],
      ['property','og:type',seo.ogType||'website'],
      ['property','og:image',seo.ogImage?new URL(seo.ogImage,origin).href:undefined],
      ['name','twitter:image',seo.ogImage?new URL(seo.ogImage,origin).href:undefined],
    ]) if(value) doc=doc.replace(new RegExp(`(<meta\\s+${attribute}="${key}"\\s+content=")[^"]*(")`),(_, start, end) => start + escape(value) + end)
    doc=doc.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/,`$1${url}$2`)
    if(seo.ogImage?.startsWith('/images/share/')) {
      await readFile('dist' + seo.ogImage)
      doc=doc.replace('</head>','<meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/></head>')
    }
    if(seo.noindex) doc=doc.replace(/(<meta\s+name="robots"\s+content=")[^"]*(")/,'$1noindex, nofollow, noarchive$2')
    doc=doc.replace('</head>',() => `<script type="application/ld+json" id="jsonld-page">${JSON.stringify(page).replace(/</g,'\\u003c')}</script></head>`)
    if(!doc.includes('data-prerendered="true"')||!/<h1[\s>]/.test(doc))throw new Error(`Route did not render: ${route}`)
    // Currency such as $150 must never be interpreted as a replacement group.
    if (seo.description) for (const field of ['description', 'og:description', 'twitter:description']) {
      if (!doc.includes(`"${field}" content="${escape(seo.description)}"`)) throw new Error(`Corrupt ${field} on ${route}`)
    }
    await writeFile(file,doc)
  }
  console.log(`Real page HTML and structured data pre-rendered for ${files.length - privatePages.size} routes including 404.`)
  // GSAP starts a ticker when legacy route modules are imported. Build-time
  // rendering has no animation clock; release it so this build step can exit.
  const { gsap } = await import('gsap')
  gsap.ticker.sleep()
}
// All render streams and file writes above have settled. Some imported legacy
// animation chunks own independent clocks; they must not keep this CLI alive.
await new Promise(resolve => setImmediate(resolve))
process.exit(0)
