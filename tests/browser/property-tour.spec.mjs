import {test,expect} from '@playwright/test'
import { publicRoutes as routes } from './public-routes.mjs'
import AxeBuilder from '@axe-core/playwright'
const stopNames=['opening','idea','record','glass','desk','playback','inquire']
async function moveCamera(page,p){
 await page.locator('.playback-track').evaluate((n,v)=>{const f=n.querySelector('.playback-view');const t=n.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(f).top);window.scrollTo({top:t+(n.offsetHeight-f.offsetHeight)*v,behavior:'instant'})},p)
}
for(const [label,width,height] of [['phone',390,844],['tablet',834,1112],['desktop',1440,900]])test('two patch leads trace the studio and the paper crop opens from the console to the full room on '+label,async({page})=>{
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');await page.evaluate(()=>document.fonts.ready)
 const cable=page.locator('.journey-cables');await expect(cable).toHaveAttribute('data-measured','true')
 expect(await page.locator('[data-wire-stop]').evaluateAll(els=>els.map(e=>e.dataset.wireStop))).toEqual(stopNames)
 for(const id of ['lead-wine','lead-copper']){
  const ok=await cable.evaluate((el,id)=>{
   const path=el.querySelector('#'+id),rect=el.getBoundingClientRect(),length=path.getTotalLength(),points=Array.from({length:401},(_,i)=>path.getPointAtLength(length*i/400))
   const elByName=Array.from(document.querySelectorAll('[data-wire-stop]'));const end=document.querySelector('.exit-jack').getBoundingClientRect(),last=points.at(-1)
   return {across:elByName.every(s=>{const r=s.getBoundingClientRect();return points.some(p=>p.y+rect.top>=r.top+20&&p.y+rect.top<=r.bottom-10&&p.x>=0&&p.x<=rect.width)}),endsInSocket:last.x>=end.left&&last.x<=end.right&&last.y+rect.top>=end.top&&last.y+rect.top<=end.bottom,different:path.getAttribute('d')!==el.querySelector('#'+(id==='lead-wine'?'lead-copper':'lead-wine')).getAttribute('d')}
  },id)
  expect(ok).toEqual({across:true,endsInSocket:true,different:true})
 }
 const track=page.locator('.playback-track'),field=track.locator('.playback-frame > .room-frame')
 await expect(page.locator('.studio-entry-plate img')).toHaveAttribute('src',/property\/control-room-entry-/)
 await expect(field.locator('img')).toHaveAttribute('src',/property\/control-room-wide-/)
 await expect(track).toHaveAttribute('data-camera','scroll')
 for(const [at,mode] of [[.04,'desk'],[.44,'pullback'],[.91,'room'],[.04,'desk']]){
  await moveCamera(page,at);await expect(track).toHaveAttribute('data-framing',mode);await expect(field).toBeInViewport()
  const g=await field.evaluate(e=>{const f=e.getBoundingClientRect(),v=e.querySelector('img').getBoundingClientRect(),m=e.querySelector('.print-mats i').getBoundingClientRect();return {still:getComputedStyle(e.querySelector('.room-camera')).transform,ratio:v.width/v.height,mask:m.width/f.width,edges:Math.max(Math.abs(f.left-v.left),Math.abs(f.top-v.top),Math.abs(f.right-v.right),Math.abs(f.bottom-v.bottom))}})
  expect(g.still).toBe('none');expect(g.ratio).toBeCloseTo(2048/1365,2);expect(g.edges).toBeLessThan(1.5)
  if(mode==='desk')expect(g.mask).toBeGreaterThan(.28)
  if(mode==='pullback'){expect(g.mask).toBeGreaterThan(.02);expect(g.mask).toBeLessThan(.27)}
  if(mode==='room')expect(g.mask).toBeCloseTo(0,2)
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
test('both room views, the cables and booking survive pause, reduced motion, save-data and no script',async({browser,baseURL})=>{
 for(const variant of ['pause','reduce','nojs','data']){
  const ctx=await browser.newContext({baseURL,javaScriptEnabled:variant!=='nojs',viewport:{width:390,height:844},reducedMotion:variant==='reduce'?'reduce':'no-preference'})
  try{
   if(variant==='data')await ctx.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}))
   const p=await ctx.newPage();await p.goto('/');if(variant==='pause')await p.getByRole('button',{name:'Pause motion',exact:true}).click()
   const t=p.locator('.playback-track');await expect(t).toHaveAttribute('data-camera','prints')
   await expect(t.locator('.still-first .room-frame')).toBeVisible();await expect(t.locator('.playback-frame > .room-frame')).toBeVisible()
   await expect(t.locator('.playback-frame > .room-frame .room-camera')).toHaveCSS('transform','none')
   await expect(p.locator('#listen-back a[data-legacy-event="booking_start"]')).toHaveAttribute('href',/^mailto:mz@legacymusicgroup\.com/)
   await expect(p.locator('.journey-cables')).toBeVisible()
   if(variant==='reduce'){const a=await new AxeBuilder({page:p}).include('.playback-track').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(a.violations).toEqual([])}
  }finally{await ctx.close()}
 }
})
test('the cable pays out from the sleeve on scroll and returns to the same point when scrolling up',async({page})=>{
 await page.setViewportSize({width:1300,height:820});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');await page.evaluate(()=>document.fonts.ready)
 const wire=page.locator('.lead-copper'),svg=page.locator('.journey-cables')
 await expect(svg).toHaveAttribute('data-draw','follow')
 const offset=()=>wire.evaluate(el=>parseFloat(getComputedStyle(el).strokeDashoffset))
 const atStart=await offset();await page.locator('#at-the-desk').scrollIntoViewIfNeeded()
 await expect.poll(offset).toBeLessThan(atStart-1000);await expect(svg.locator('.tip-copper')).toHaveCSS('opacity','1')
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await expect.poll(offset).toBeCloseTo(atStart,0)
 await page.getByRole('button',{name:'Pause motion',exact:true}).click();await expect(svg).toHaveAttribute('data-draw','static')
 await expect(svg.locator('.tip-copper')).toHaveCSS('opacity','0');expect(await wire.evaluate(el=>el.style.strokeDasharray)).toBe('')
})

test('all public pages use the property imagery without a portrait or people scene, including all team profiles',async({request})=>{
 expect(routes.length).toBeGreaterThan(30)
 const profiles=routes.filter(p=>/^\/engineers\/[^/]+/.test(p))
 expect(profiles.length).toBeGreaterThan(2)
 const blocked=/\/(?:images\/listening\/|(?:team-(?:ray|wayne|terry|matthew)|portraits-wall|owner-rooftop)(?:[-.]))/i
 for(const path of routes){const res=await request.get(path);expect(res.status(),path).toBe(200);const html=await res.text()
  const media=[...html.matchAll(/<(?:img|source|link|meta)\b[^>]*>/gi)].map(x=>x[0]).filter(x=>/src=|srcSet=|as="image"|property="og:image"/i.test(x))
  for(const tag of media)expect(tag,path).not.toMatch(blocked)
  if(profiles.includes(path)){expect(html).toMatch(/<h1[^>]*>[^<]+<\/h1>/);expect(html).toContain('Email the studio')}
 }
})
