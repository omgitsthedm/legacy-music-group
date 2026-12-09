import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';
const productionRelease=process.env.QA_RELEASE_MODE==='production';
const entries=await readdir('dist',{recursive:true,withFileTypes:true});
const routes=entries.filter(e=>e.isFile()&&e.name==='index.html').map(e=>'/'+path.relative('dist',e.parentPath).replaceAll(path.sep,'/')).sort();
const sampled=['/','/studio','/services','/pricing','/engineers','/contact'];
const shots=process.env.QA_SCREENSHOTS || '../screenshots/preserved-local';
for(const width of [390,1440]) test(`original routes render at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:width===390?844:1000});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const route of routes){
  const response=await page.goto(route,{waitUntil:'load'});expect(response.status(),route).toBe(200);
  await expect(page.locator('h1'),route).toHaveCount(1);
  await expect(page.locator('h1'),route).not.toBeEmpty();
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
 expect(routes).toHaveLength(36);expect(errors).toEqual([]);
});
for(const width of [320,768,1024])test(`original homepage reflows at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.goto('/');
 await expect(page.getByRole('heading',{name:'Record Your Legacy',exact:true})).toBeVisible();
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
 await expect(page.getByRole('heading',{name:'Record Your Legacy',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Toggle menu'})).toHaveAttribute('aria-expanded','false');
});
test('native booking and contact stay on Legacy',async({page})=>{
 await page.goto('/contact');
 await expect(page.getByRole('link',{name:'Book a session',exact:true}).first()).toHaveAttribute('href','/book');
 expect(await page.locator('a[href="mailto:info@legacymusicgroup.com"]').count()).toBeGreaterThan(0);
 await expect(page.locator('form')).toHaveCount(1);
});
async function useBookingFixtures(page,{catalogStatus=200,status='pending',checkoutHandler}={}){
 await page.route('**/api/booking/catalog',route=>route.fulfill({status:catalogStatus,contentType:'application/json',body:catalogStatus===200?JSON.stringify({timezone:'America/Chicago',services:[{id:'service-recording',name:'Recording',durationOptions:[{durationMinutes:120,priceCents:15000,currency:'USD',label:'Two hours',staffIds:['staff-matthew']}]}],staff:[{id:'staff-matthew',displayName:'Matthew',serviceIds:['service-recording']}]}):JSON.stringify({error:{code:'booking_configuration_unavailable',message:'Booking is being configured. Please contact the studio.'}})}));
 await page.route('**/api/booking/availability?**',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({timezone:'America/Chicago',date:'2027-01-15',serviceId:'service-recording',durationMinutes:120,slots:[{startIso:'2027-01-15T20:00:00.000Z',staffId:'staff-matthew'}]})}));
 await page.route('**/api/booking/checkout',route=>checkoutHandler?checkoutHandler(route):route.fulfill({contentType:'application/json',body:JSON.stringify({checkoutUrl:'/booking/confirmation?session_id=cs_fixture',sessionId:'cs_fixture',bookingId:'booking_fixture'})}));
 await page.route('**/api/booking/status?**',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({status,booking:{serviceName:'Recording',staffName:'Matthew',startIso:'2027-01-15T20:00:00.000Z',durationMinutes:120}})}));
}
for(const width of [390,768,1440])test(`native booking fixture reflows at ${width}px`,async({page})=>{
 await useBookingFixtures(page);await page.setViewportSize({width,height:900});await page.goto('/book');
 await expect(page.getByRole('heading',{name:'Book time at Legacy.'})).toBeVisible();await expect(page.getByLabel('Service')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('native booking fixture reaches truthful pending payment state without a live checkout',async({page})=>{
 await useBookingFixtures(page);await page.goto('/book');
 await page.getByLabel('Service').selectOption('service-recording');await page.getByLabel('Length').selectOption('120');
 await page.getByLabel('Date').fill('2027-01-15');await page.getByRole('button',{name:'Check availability'}).click();
 await page.getByRole('button',{name:/Jan 15/}).click();await page.getByLabel('Name').fill('Fixture Customer');await page.getByLabel('Email').fill('fixture@example.test');await page.getByLabel('Phone').fill('2145550100');
 await page.getByRole('button',{name:'Continue to secure payment'}).click();await expect(page.getByRole('heading',{name:'Your payment is still pending.'})).toBeVisible();
});
test('native booking faithfully shows a public catalog error',async({page})=>{
 await useBookingFixtures(page,{catalogStatus:503});await page.goto('/book');
 await expect(page.getByRole('alert')).toContainText('Booking is being configured. Please contact the studio.');await expect(page.locator('select')).toHaveCount(0);
});
test('same-duration catalog options retain every engineer and show the selected engineer price',async({page})=>{
 await page.route('**/api/booking/catalog',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({timezone:'America/Chicago',services:[{id:'recording',name:'Recording',durationOptions:[{durationMinutes:60,priceCents:7500,currency:'USD',staffIds:['staff-a']},{durationMinutes:60,priceCents:10000,currency:'USD',staffIds:['staff-b']}]}],staff:[{id:'staff-a',displayName:'Avery',serviceIds:['recording']},{id:'staff-b',displayName:'Blake',serviceIds:['recording']}]})}));
 await page.route('**/api/booking/availability?**',route=>{const staffId=new URL(route.request().url()).searchParams.get('staffId');return route.fulfill({contentType:'application/json',body:JSON.stringify({slots:[{startIso:'2027-01-15T20:00:00.000Z',staffId}]})})});
 await page.goto('/book');await page.getByLabel('Service').selectOption('recording');await page.getByLabel('Length').selectOption('60');
 await expect(page.getByLabel('Length')).toContainText('$75.00–$100.00');await expect(page.getByLabel('Length').locator('option')).toHaveCount(2);await expect(page.getByLabel('Engineer').locator('option')).toHaveCount(3);
 await page.getByLabel('Engineer').selectOption('staff-b');await page.getByLabel('Date').fill('2027-01-15');await page.getByRole('button',{name:'Check availability'}).click();await expect(page.getByRole('button',{name:/Blake.*\$100\.00/})).toBeVisible();await page.getByRole('button',{name:/Blake.*\$100\.00/}).click();await expect(page.getByText(/Dallas local time.*\$100\.00/)).toBeVisible();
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
test('checkout and contact retries retain their in-memory idempotency key',async({page})=>{
 const checkoutKeys=[];await useBookingFixtures(page,{checkoutHandler:route=>{checkoutKeys.push(route.request().headers()['idempotency-key']);return route.abort('timedout')}});await page.goto('/book');
 await page.getByLabel('Service').selectOption('service-recording');await page.getByLabel('Length').selectOption('120');await page.getByLabel('Date').fill('2027-01-15');await page.getByRole('button',{name:'Check availability'}).click();await page.getByRole('button',{name:/Jan 15/}).click();await page.getByLabel('Name').fill('Fixture Customer');await page.getByLabel('Email').fill('fixture@example.test');await page.getByLabel('Phone').fill('2145550100');await page.getByRole('button',{name:'Continue to secure payment'}).click();await expect(page.getByRole('alert')).toBeVisible();await page.getByRole('button',{name:'Continue to secure payment'}).click();await expect.poll(()=>checkoutKeys.length).toBe(2);expect(checkoutKeys[0]).toBe(checkoutKeys[1]);await page.getByLabel('Name').fill('Changed Customer');await page.getByRole('button',{name:'Continue to secure payment'}).click();await expect.poll(()=>checkoutKeys.length).toBe(3);expect(checkoutKeys[2]).not.toBe(checkoutKeys[1]);
 const contactKeys=[];await page.route('**/api/contact',route=>{contactKeys.push(route.request().headers()['idempotency-key']);return route.abort('timedout')});await page.goto('/contact');await page.getByLabel('Name').fill('Fixture Contact');await page.getByLabel('Email').fill('contact@example.test');await page.getByLabel(/Phone/).fill('2145550100');await page.getByLabel('What are you working on?').fill('First message');await page.getByRole('button',{name:'Send message'}).click();await expect(page.getByRole('alert')).toBeVisible();await page.getByRole('button',{name:'Send message'}).click();await expect.poll(()=>contactKeys.length).toBe(2);expect(contactKeys[0]).toBe(contactKeys[1]);await page.getByLabel('What are you working on?').fill('Changed message');await page.getByRole('button',{name:'Send message'}).click();await expect.poll(()=>contactKeys.length).toBe(3);expect(contactKeys[2]).not.toBe(contactKeys[1]);
});
test('native contact truthfully distinguishes pending notification and leaves phone optional',async({page})=>{
 await page.route('**/api/contact',route=>route.fulfill({status:201,contentType:'application/json',body:JSON.stringify({accepted:true,notificationState:'pending'})}));await page.goto('/contact');
 await page.getByLabel('Name').fill('Fixture Contact');await page.getByLabel('Email').fill('contact@example.test');await page.getByLabel('What are you working on?').fill('Need a quick answer');await page.getByRole('button',{name:'Send message'}).click();await expect(page.getByRole('status')).toContainText('Your request was saved. Email notification is pending; call the studio if you need a quick answer.');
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
test('original entrance and pinned gallery motion remain enabled',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');
 await expect(page.locator('.hero-headline')).toHaveCSS('opacity','1',{timeout:8000});
 await expect(page.locator('.pin-spacer')).toHaveCount(5);
 await expect(page.locator('.hero-headline')).toHaveText('Record Your Legacy');
});
test('false search metadata is removed without changing visible content',async({page})=>{
 await page.goto('/');await expect(page.locator('#jsonld-home-website')).toBeAttached();
 const schema=JSON.parse(await page.locator('#jsonld-home-website').textContent());
 expect(schema.name).toBe('Legacy Music Group');expect(schema.potentialAction).toBeUndefined();
});
test('deep links, historical aliases, held commerce, and crawl headers survive',async({request})=>{
 const missing=await request.get('/not-a-real-legacy-page');expect(missing.status()).toBe(404);
 const old=await request.get('/engineers/1',{maxRedirects:0});expect(old.status()).toBe(301);expect(old.headers().location).toContain('/engineers/matthew');
 const formerService=await request.get('/services/recording/',{maxRedirects:0});expect(formerService.status()).toBe(301);expect(formerService.headers().location).toBe('/services');
 const formerBooking=await request.get('/service-plus/',{maxRedirects:0});expect(formerBooking.status()).toBe(301);expect(formerBooking.headers().location).toBe('/book');
 const booking=await request.get('/book');expect(booking.status()).toBe(200);expect(await booking.text()).toContain('<title>Book a Session | Legacy Music Group</title>');
 for(const [path,target] of [['/recording-studio/','/'],['/courses/drums-course/','/']]){
  const formerPage=await request.get(path,{maxRedirects:0});expect(formerPage.status(),path).toBe(301);expect(formerPage.headers().location,path).toBe(target);
 }
 for(const path of ['/shop/','/buy-beats/','/cart/','/checkout/','/product/legacy-logo-t-shirt/','/product-category/apparel/','/product-tag/hats/']){
  const heldCommerce=await request.get(path,{maxRedirects:0});expect(heldCommerce.status(),path).toBe(301);expect(heldCommerce.headers().location,path).toBe('/contact');
 }
 const deep=await request.get('/blog/inside-legacy-studio/');expect(deep.status()).toBe(200);expect(await deep.text()).toMatch(/src="\/assets\/index-/);
 expect(deep.headers()['x-robots-tag']).toContain(productionRelease?'index':'noindex');expect(deep.headers()['x-content-type-options']).toBe('nosniff');
});
