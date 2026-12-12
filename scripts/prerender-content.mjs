import { build } from 'vite'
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
    const {html,seo,page}=await render(route)
    let doc=await readFile(file,'utf8')
    const title=seo.title==='Legacy Music Group'?seo.title:`${seo.title} | Legacy Music Group`
    const url=origin+(seo.path||'/')
    // React emits accurate image hints from the rendered components. Discard
    // metadata-only hints so obsolete sizes never download a second variant.
    doc=doc.replace(/<link\b(?=[^>]*\brel="preload")(?=[^>]*\bas="image")[^>]*>/gi,'')
    doc=doc.replace(/<!--legacy-app:start-->[\s\S]*?<!--legacy-app:end-->/,`<div id="root" data-prerendered="true">${html}</div>`)
      .replace(/<title>.*?<\/title>/,`<title>${escape(title)}</title>`)
    for(const [attribute,key,value] of [
      ['name','description',seo.description],['property','og:title',title],['property','og:description',seo.description],
      ['property','og:url',url],['name','twitter:title',title],['name','twitter:description',seo.description],
      ['property','og:type',seo.ogType||'website'],
      ['property','og:image',seo.ogImage?new URL(seo.ogImage,origin).href:undefined],
      ['name','twitter:image',seo.ogImage?new URL(seo.ogImage,origin).href:undefined],
    ]) if(value) doc=doc.replace(new RegExp(`(<meta\\s+${attribute}="${key}"\\s+content=")[^"]*(")`),`$1${escape(value)}$2`)
    doc=doc.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/,`$1${url}$2`)
    if(seo.noindex) doc=doc.replace(/(<meta\s+name="robots"\s+content=")[^"]*(")/,'$1noindex, nofollow, noarchive$2')
    doc=doc.replace('</head>',`<script type="application/ld+json" id="jsonld-page">${JSON.stringify(page).replace(/</g,'\\u003c')}</script></head>`)
    if(!doc.includes('data-prerendered="true"')||!/<h1[\s>]/.test(doc))throw new Error(`Route did not render: ${route}`)
    await writeFile(file,doc)
  }
  console.log(`Real page HTML and structured data pre-rendered for ${files.length} routes.`)
  // GSAP starts a ticker when legacy route modules are imported. Build-time
  // rendering has no animation clock; release it so this build step can exit.
  const { gsap } = await import('gsap')
  gsap.ticker.sleep()
}
// All render streams and file writes above have settled. Some imported legacy
// animation chunks own independent clocks; they must not keep this CLI alive.
await new Promise(resolve => setImmediate(resolve))
process.exit(0)
