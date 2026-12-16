import {test,expect} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { publicRoutes } from './public-routes.mjs'
test('the sound blocks and two clean ink tracks reach every public route in the static site',async({request})=>{
 const sitemap=await request.get('/sitemap.xml')
 expect(sitemap.status()).toBe(200)
 const map=await sitemap.text()
 const listed=[...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname).sort()
 expect(listed).toEqual(process.env.QA_RELEASE_MODE==='production' ? publicRoutes : [])
 expect(publicRoutes).toHaveLength(38)
 for(const route of publicRoutes){
  const r=await request.get(route);expect(r.status()).toBe(200);const html=await r.text()
  expect(html,route).toContain('data-sound-blocks=')
  expect(html,route).not.toMatch(/class="(?:wire-shadow|wire-sheen|warm-dial|patch-sprite|rack-lamps)|src="[^"]*\/materials\/patch-lead/)
  if(route!=='/'){expect(html,route).toContain('class="section-leads"');expect(html,route).toContain('aria-label="Studio tour"')}
 }
})
test('paired cables stay separated around the bends; the moving plug uses the same ink',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/')
 for(const width of [320,390,680,768,834,1024,1360,1920]){
  await page.setViewportSize({width,height:900})
  const n=page.locator('.journey-cables');await expect.poll(()=>n.getAttribute('viewBox')).toMatch(new RegExp('^0 0 '+width+' '))
  const geometry=await n.evaluate(async e=>{
   await document.fonts.ready; await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
   const paths=['#lead-copper','#lead-wine'].map(s=>[...e.querySelector(s).getAttribute('d').matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map(m=>[+m[1],+m[2]]))
   const [a,b]=paths,area=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);let intersections=0
   for(let i=1;i<a.length;i++)for(let j=Math.max(1,i-36);j<Math.min(i+37,b.length);j++){
    const p=a[i-1],q=a[i],r=b[j-1],s=b[j];if(area(p,q,r)*area(p,q,s)<0&&area(r,s,p)*area(r,s,q)<0)intersections++
   }
   const root=e.parentElement,base=root.getBoundingClientRect(),masks=[...e.querySelectorAll('#wire-behind-print [data-window],#wire-behind-print [data-label-knockouts] rect')].map(el=>el.getBBox())
   const words=[],walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
   for(let node=walker.nextNode();node;node=walker.nextNode()){
    if(!node.textContent.trim()||node.parentElement.closest('svg,noscript,style,script,.still-first,.playback-track'))continue
    const range=document.createRange();range.selectNodeContents(node)
    for(const r of range.getClientRects())if(r.width&&r.height)words.push({x:r.x-base.x-2,y:r.y-base.y-2,width:r.width+4,height:r.height+4,text:node.textContent.trim()})
   }
   const inside=([x,y],r)=>x>=r.x&&x<=r.x+r.width&&y>=r.y&&y<=r.y+r.height
   const obscured=new Set()
   for(const path of paths)for(const point of path){
    if(masks.some(m=>inside(point,m)))continue
    for(const word of words)if(inside(point,word))obscured.add(word.text)
   }
   return {obscured:[...obscured],intersections,points:a.length,layers:[...e.querySelectorAll('.one-lead')].map(g=>g.querySelectorAll('use').length),sameInk:getComputedStyle(e.querySelector('.tip-copper')).color===getComputedStyle(e.querySelector('.lead-copper')).stroke}
  })
  expect(geometry.intersections,width+'px').toBe(0);expect(geometry.obscured,width+'px').toEqual([]);expect(geometry.points).toBeGreaterThan(400);expect(geometry.layers).toEqual([1,1]);expect(geometry.sameInk).toBe(true)
 }
})
test('a room link returns to its exact chapter from another page and booking is email-only',async({page})=>{
 for(const [route,name,anchor] of [['/music','The B Room','b-room'],['/spoken-word','The vocal booth','at-the-mic'],['/contact','The studio lounge','studio-lounge'],['/gear','Control Room A','listen-back']]){
  await page.goto(route);await page.locator('.section-leads[data-measured=true]').waitFor({state:'attached'})
  const link=page.getByRole('complementary',{name:'Studio tour'}).getByRole('link',{name});await link.focus();await page.keyboard.press('Enter')
  await expect(page).toHaveURL(new RegExp('/#'+anchor+'$'));await expect(page.locator('#'+anchor)).toBeInViewport()
  await expect(page.locator('main a[data-legacy-event=booking_start]').first()).toHaveAttribute('href',/^mailto:mz@legacymusicgroup\.com/)
 }
})
test('the wall study stays legible with the cable and controls on desktop and phone',async({page})=>{
 for(const width of [390,1360]){
  await page.setViewportSize({width,height:900});await page.goto('/#wall-study')
  const wall=page.locator('#wall-study');await expect(wall).toBeInViewport();await expect(wall.locator('.wall-shot img')).toHaveAttribute('src',/stone-acoustics/)
  await expect(wall.locator('.wall-swatch [data-sound-blocks]')).toBeVisible()
  const a=await new AxeBuilder({page}).include('#wall-study').include('.mic-controls').include('.studio-entry').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(a.violations).toEqual([])
 }
})
test('the studio headlines stay upright and the original agency mark moves only when allowed',async({page})=>{
 const dest='https://littlefightnyc.com/case-studies/legacy-music-group/'
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/')
 const headline=page.getByRole('heading',{level:1})
 await expect(headline).toHaveText('Music and voice in Deep Ellum.');await expect(headline).toHaveCSS('font-style','normal')
 expect(Number(await headline.evaluate(h=>getComputedStyle(h).fontWeight))).toBeGreaterThanOrEqual(650)
 await expect(page.locator('main :is(h1,h2) em')).toHaveCount(0)
 const credit=page.locator('footer #site-credit a.lfc'),boat=credit.locator('.lfc-motion'),still=credit.locator('.lfc-still'),mark=credit.locator('.lfc-mark')
 await credit.scrollIntoViewIfNeeded();await expect(credit).toHaveAccessibleName('Cared For By LittleFightNYC.com. View case study for Legacy Music Group');await expect(credit).toHaveAttribute('href',dest)
 const bounds=await mark.boundingBox();expect(bounds.width).toBeGreaterThanOrEqual(32);expect(bounds.height).toBeGreaterThan(12)
 await expect(boat).toHaveAttribute('src','/lf-steam.gif')
 await expect(boat).toBeVisible()
 await expect(credit.locator('.lfc-wave span').last()).toHaveCSS('animation-name','lfc-ripple')
 await boat.evaluate(img=>img.decode())
 const frame=async()=>boat.screenshot({animations:'allow'})
 const before=await frame()
 await expect.poll(async()=>!(await frame()).equals(before),{timeout:8500}).toBe(true)
 await page.getByRole('button',{name:'Pause motion',exact:true}).click()
 await expect(boat).toBeHidden()
 await expect(still).toBeVisible()
 await still.evaluate(img=>img.decode())
 await page.getByRole('button',{name:'Resume motion',exact:true}).click()
 await expect(boat).toBeVisible()
 await page.emulateMedia({reducedMotion:'reduce'})
 await expect(boat).toBeHidden()
 await expect(still).toBeVisible()
 await expect(credit).toBeVisible()
})
