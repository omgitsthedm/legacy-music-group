import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { publicRoutes as routes } from './public-routes.mjs';
const productionRelease=process.env.QA_RELEASE_MODE==='production';
const sampled=['/','/music','/spoken-word','/studio','/services','/pricing','/book','/contact'];
const shots=process.env.QA_SCREENSHOTS || '../screenshots/preserved-local';
for(const width of [390,1440]) test(`original routes render at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:width===390?844:1000});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const route of routes){
  const response=await page.goto(route,{waitUntil:'load'});expect(response.status(),route).toBe(200);
  await expect(page.locator('h1'),route).toHaveCount(1);
  await expect(page.locator('h1'),route).not.toBeEmpty();
  await expect(page.locator('body'),route).not.toContainText(/\bMike\b|\bZiemer\b/);
  expect(await page.locator('meta[name="description"]').getAttribute('content'),route).not.toMatch(/\bMike\b|\bZiemer\b/);
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route).toBe(true);
  if(sampled.includes(route)){
   const scan=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(scan.violations,route).toEqual([]);
   await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,35));}scrollTo(0,0);});
   await page.waitForTimeout(200);
   await mkdir(shots,{recursive:true});
   const name=route==='/'?'home':route.slice(1);const device=width===390?'mobile':'desktop';
   await page.screenshot({path:path.join(shots,`${name}-${device}.png`),fullPage:true});
   if(route==='/')await page.screenshot({path:path.join(shots,`home-${device}-viewport.png`)});
  }
 }
 expect(routes).toHaveLength(38);expect(errors).toEqual([]);
});
for(const width of [320,768,1024])test(`original homepage reflows at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.goto('/');
 await expect(page.getByRole('heading',{name:/Music and voice in Deep Ellum\./i})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('mobile menu supports keyboard focus, Tab wrapping and Escape',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 const toggle=page.getByRole('button',{name:'Toggle menu'});await toggle.focus();await page.keyboard.press('Enter');
 await expect(toggle).toHaveAttribute('aria-expanded','true');
 const panel=page.locator('#legacy-mobile-navigation');await expect(panel.locator('a').first()).toBeFocused();
 await panel.locator('a').last().focus();await page.keyboard.press('Tab');await expect(toggle).toBeFocused();
 await page.keyboard.press('Shift+Tab');await expect(panel.locator('a').last()).toBeFocused();
 await page.keyboard.press('Escape');await expect(toggle).toHaveAttribute('aria-expanded','false');await expect(toggle).toBeFocused();
});
test('mobile home link closes the open menu without changing its design',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/contact');await page.getByRole('button',{name:'Toggle menu'}).click();
 await page.getByRole('link',{name:'Legacy Music Group home'}).click();
 await expect(page.getByRole('heading',{name:/Music and voice in Deep Ellum\./i})).toBeVisible();
 await expect(page.getByRole('button',{name:'Toggle menu'})).toHaveAttribute('aria-expanded','false');
});
// Public booking is email-only by owner request; backend reservation tests remain intact.
for(const width of [320,390,768,1440])test(`email session request reflows at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 const writes=[];page.on('request',r=>{if(r.method()!=='GET'&&r.method()!=='HEAD')writes.push(r.url());});
 await page.goto('/book');await expect(page.getByRole('heading',{name:'Book a session',level:1})).toBeVisible();
 await expect(page.locator('main').getByRole('link',{name:'mz@legacymusicgroup.com',exact:true})).toHaveAttribute('href','mailto:mz@legacymusicgroup.com?subject=Studio%20session%20request');
 await expect(page.locator('form,select,a[href^="tel:"]')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);expect(writes).toEqual([]);
});
test('all sampled visitor pages direct inquiries to Mike instead of phone or checkout',async({page})=>{
 for(const route of ['/','/music','/spoken-word','/contact','/services','/pricing','/events','/book']){
  await page.goto(route);await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  expect(await page.locator('a[href^="mailto:mz@legacymusicgroup.com"]').count(),route).toBeGreaterThan(0);
  await expect(page.locator('a[href^="mailto:info@legacymusicgroup.com"]')).toHaveCount(0);
 }
 await page.goto('/contact');await expect(page.locator('form')).toHaveCount(0);
});
async function useStudioAdminFixtures(page){
 const calls={cancelCsrf:null,block:null};
 await page.route('**/api/admin/session',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({authenticated:true,csrfToken:'fixture-csrf-token',expiresAt:'2027-01-15T22:00:00.000Z'})}));
 await page.route('**/api/admin/dashboard?**',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({bookings:[{id:'booking-fixture',status:'confirmed',startsAt:'2027-01-15T20:00:00.000Z',endsAt:'2027-01-15T22:00:00.000Z',service:{id:'service-recording',name:'Recording'},staff:{id:'staff-matthew',displayName:'Matthew'},customer:{name:'Fixture Customer',email:'fixture@example.test',phone:'2145550100'},notes:'Fixture notes only.',paymentStatus:'paid'}]})}));
 await page.route('**/api/admin/inquiries?**',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({inquiries:[{id:'inquiry-fixture',name:'Fixture Inquiry',email:'inquiry@example.test',message:'Fixture inquiry only.',notificationState:'accepted',createdAt:'2027-01-14T20:00:00.000Z'}]})}));
 await page.route('**/api/booking/catalog',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({timezone:'America/Chicago',services:[],staff:[{id:'staff-matthew',displayName:'Matthew',serviceIds:[]}]})}));
 await page.route('**/api/admin/bookings/booking-fixture/cancel',route=>{calls.cancelCsrf=route.request().headers()['x-csrf-token'];return route.fulfill({contentType:'application/json',body:JSON.stringify({id:'booking-fixture',status:'cancelled',refundIssued:false,paymentActionRequired:true})})});
 await page.route('**/api/admin/blocks',route=>{calls.block=route.request().postDataJSON();return route.fulfill({status:201,contentType:'application/json',body:JSON.stringify({id:'block-fixture',startsAt:'2027-01-15T16:00:00.000Z',endsAt:'2027-01-15T18:00:00.000Z'})})});
 await page.route('**/api/admin/logout',route=>route.fulfill({status:204}));
 return calls;
}
test('private studio fixture keeps operator records gated and has a clear logout',async({page})=>{
 const calls=await useStudioAdminFixtures(page);await page.goto('/studio-admin');
 await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);
 await expect(page.getByRole('heading',{name:'Private studio access'})).toBeVisible();await expect(page.getByText('Fixture Customer')).toHaveCount(0);
 await page.getByLabel('Studio credential').fill('fixture-only-credential');await page.getByRole('button',{name:'Open studio view'}).click();
 await expect(page.getByRole('heading',{name:'Studio operations'})).toBeVisible();await expect(page.getByText('Fixture Customer')).toBeVisible();await page.getByRole('button',{name:'Cancel booking'}).click();await expect(page.getByRole('dialog')).toContainText('does not issue a refund');await page.getByRole('button',{name:'Confirm cancellation'}).click();await expect(page.getByText('Booking cancelled. No refund was issued; complete any needed refund manually in Stripe.')).toBeVisible();expect(calls.cancelCsrf).toBe('fixture-csrf-token');
 await page.getByLabel('Start').fill('2027-01-15T10:00');await page.getByLabel('End').fill('2027-01-15T12:00');await page.getByLabel('Reason').fill('Fixture maintenance');await page.getByRole('button',{name:'Add time block'}).click();await expect(page.getByText('Time block added. It is now excluded from new availability.')).toBeVisible();expect(calls.block).toMatchObject({startsAt:expect.stringMatching(/Z$/),endsAt:expect.stringMatching(/Z$/),reason:'Fixture maintenance'});
 await page.getByRole('button',{name:'Log out'}).click();await expect(page.getByRole('heading',{name:'Private studio access'})).toBeVisible();
});
test('FAQ and keyboard skip link work',async({page})=>{
 await page.goto('/faq');await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Skip to main content'})).toBeFocused();
 await page.keyboard.press('Enter');await expect(page.locator('main')).toBeFocused();
 const first=page.locator('details').first();await first.locator('summary').click();await expect(first).toHaveAttribute('open','');
 await expect(first.locator('p')).toBeVisible();
});
test('analytics remains off on this host after consent and navigation',async({page})=>{
 const tracking=[];page.on('request',r=>{if(/googletagmanager|google-analytics|connect\.facebook|facebook\.com\/tr/.test(r.url()))tracking.push(r.url());});
 await page.goto('/');await expect(page.getByRole('region',{name:'Analytics preferences'})).toContainText('Allow analytics & cookies?');await expect(page.getByRole('button',{name:'No',exact:true})).toBeVisible();await page.getByRole('button',{name:'Yes',exact:true}).click();await page.goto('/services');
 await expect(page.locator('h1')).toBeVisible();expect(tracking).toEqual([]);
});
for (const preference of ['reduce', 'no-preference']) {
 test('creative session entrances work with motion ' + preference, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: preference });
  for (const [entrance,details,route,title] of [
   ['Follow a song','Explore music recording','/music','Music recording'],
   ['Follow a script','Explore voice recording','/spoken-word','Spoken word']
  ]) {
   await page.goto('/');
   await page.getByRole('link',{name:entrance,exact:true}).click();
   await expect(page).toHaveURL(/#at-the-mic$/);
   const service=page.getByRole('link',{name:details,exact:true});
   await expect(service).toHaveAttribute('href',route);
   await service.click();
   await expect(page.getByRole('heading',{level:1})).toHaveText(title);
   const draft = new URL(await page.locator('main a[data-legacy-event="booking_start"]').first().getAttribute('href'))
   expect(draft.protocol).toBe('mailto:')
   expect(draft.pathname).toBe('mz@legacymusicgroup.com')
   expect(draft.searchParams.get('subject')).toBe(route === '/music' ? 'Music session in Dallas' : 'Spoken-word session in Dallas')
   expect(draft.searchParams.get('body')).toContain('Preferred dates:')
   expect([...draft.searchParams.keys()]).toEqual(['subject','body'])
   await page.goBack();
   await expect(page).toHaveURL(/#at-the-mic$/);
  }
 });
}
test('false search metadata is removed without changing visible content',async({page})=>{
 await page.goto('/');await expect(page.locator('#jsonld-studio-identity')).toBeAttached();
 const schema=JSON.parse(await page.locator('#jsonld-studio-identity').textContent())['@graph'].find(s=>s['@type']==='WebSite');
 expect(schema.name).toBe('Legacy Music Group');expect(schema.potentialAction).toBeUndefined();
});
test('every public route contains actual content and schema before JavaScript',async({request})=>{
 for(const route of routes){
  const response=await request.get(route);const html=await response.text();
  expect(response.status(),route).toBe(200);
  const headerRobots=response.headers()['x-robots-tag'].toLowerCase().split(',').map(value=>value.trim());
  const metaRobots=html.match(/<meta name="robots" content="([^"]+)"/i)?.[1].toLowerCase().split(',').map(value=>value.trim());
  for (const directives of [headerRobots,metaRobots]) {
   expect(directives,route).toContain(productionRelease?'index':'noindex');
   expect(directives,route).not.toContain(productionRelease?'noindex':'index');
   expect(directives,route).toContain(productionRelease?'follow':'nofollow');
   expect(directives,route).not.toContain(productionRelease?'nofollow':'follow');
  }
  expect((html.match(/<h1[\s>]/g)||[]).length,route).toBe(1);
  expect(html,route).toContain('data-prerendered="true"');
  expect(html,route).toContain('id="jsonld-studio-identity"');
  expect(html,route).not.toContain('studio information is loading');
  expect(html,route).not.toContain('id="S:0"');
  expect(html,route).not.toContain('$RV=function');
  expect(html,route).toContain(`rel="canonical" href="https://${productionRelease?'legacymusicgroup.com':'legacy-music-group.netlify.app'}${route}"`);
  const blocks=[...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  expect(blocks.length,route).toBeGreaterThan(1);
  if(route==='/gear')expect(html).not.toContain('"@type":"Product"');
 }
});
test('deep links, historical aliases, held commerce, and crawl headers survive',async({request})=>{
 const missing=await request.get('/not-a-real-legacy-page');expect(missing.status()).toBe(404);
 const old=await request.get('/engineers/1',{maxRedirects:0});expect(old.status()).toBe(301);expect(old.headers().location).toBe('/book');
 const formerService=await request.get('/services/recording/',{maxRedirects:0});expect(formerService.status()).toBe(301);expect(formerService.headers().location).toBe('/services');
 const formerBooking=await request.get('/service-plus/',{maxRedirects:0});expect(formerBooking.status()).toBe(301);expect(formerBooking.headers().location).toBe('/book');
 const booking=await request.get('/book');expect(booking.status()).toBe(200);expect(await booking.text()).toContain('<title>Book a Recording Session in Dallas | Legacy Music Group</title>');
 for(const [path,target] of [['/recording-studio/','/'],['/courses/drums-course/','/']]){
  const formerPage=await request.get(path,{maxRedirects:0});expect(formerPage.status(),path).toBe(301);expect(formerPage.headers().location,path).toBe(target);
 }
 for(const path of ['/shop/','/buy-beats/','/cart/','/checkout/','/product/legacy-logo-t-shirt/','/product-category/apparel/','/product-tag/hats/']){
  const heldCommerce=await request.get(path,{maxRedirects:0});expect(heldCommerce.status(),path).toBe(301);expect(heldCommerce.headers().location,path).toBe('/contact');
 }
 const deep=await request.get('/blog/inside-legacy-studio/');expect(deep.status()).toBe(200);expect(await deep.text()).toMatch(/src="\/assets\/index-/);
 expect(deep.headers()['x-content-type-options']).toBe('nosniff');
});
