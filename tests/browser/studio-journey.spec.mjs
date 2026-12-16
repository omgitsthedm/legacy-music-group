import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const recipient = 'mz@legacymusicgroup.com'
const production = 'https://legacymusicgroup.com'

test('session controls become available only when the first interaction can update the email',async({page})=>{
  for(const [route, chunk, selector, link, expected] of [
    ['/pricing','Pricing','.budget-hours [data-hours="3"]','.session-budget a[href^="mailto:"]','3 hours'],
    ['/book','Booking','.guide-keys [data-session="voice"]','.guide-email','Record voiceover'],
  ]){
    const filter = '**/assets/'+chunk+'-*.js'
    let resume
    const hold = new Promise(resolve=>{resume=resolve})
    await page.route(filter, async request=>{await hold;await request.continue()})
    const control = page.locator(selector)
    try {
      await page.goto(route,{waitUntil:'commit'})
      await expect(control).toBeVisible()
      await expect(control).toBeDisabled({timeout:1500})
      await expect(page.locator(link)).toHaveAttribute('href',/^mailto:mz@legacymusicgroup\.com\?/)
    } finally {
      resume()
    }
    await control.click()
    await expect(control).toHaveAttribute('aria-pressed','true')
    const email=new URL(await page.locator(link).getAttribute('href'))
    expect(email.searchParams.get('subject')).toContain(expected)
    if(route==='/pricing')await expect(page.locator('#budget-total strong')).toHaveText('$300')
    await page.unroute(filter)
  }
})

test('staff and confirmation links load directly without joining the public sitemap', async ({page,request}) => {
  const map = await (await request.get('/sitemap.xml')).text()
  const tracked = []
  page.on('request', req => {
    if (/google-analytics|googletagmanager|facebook\.net|facebook\.com\/tr/.test(req.url())) tracked.push(req.url())
  })
  await page.addInitScript(() => localStorage.setItem('legacy:analytics-consent:v1','granted'))
  for (const [path, heading] of [['/studio-admin','Private studio access'],['/booking/confirmation','Looking for a booking?']]) {
    expect(map).not.toContain(path)
    const response = await page.goto(path)
    expect(response.status()).toBe(200)
    expect(response.headers()['cache-control']).toContain('no-store')
    expect(response.headers()['x-robots-tag']).toContain('noindex')
    expect(response.headers()['referrer-policy']).toBe('no-referrer')
    await expect(page.getByRole('heading',{name:heading})).toBeVisible()
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/)
  }
  await page.route('**/api/booking/status?*', route => route.fulfill({
    contentType:'application/json', body:JSON.stringify({status:'pending'})
  }))
  await page.goto('/booking/confirmation?session_id=fixture-only')
  await expect(page.getByText('Your payment is still pending.')).toBeVisible()
  expect(tracked).toEqual([])
  expect((await request.get('/studio-admin/unknown')).status()).toBe(404)
})

test('analytics can be revisited in the footer without obscuring the planner', async ({page}) => {
  await page.setViewportSize({width:320,height:640})
  await page.goto('/book?session=podcast')
  const preferences = page.getByRole('region',{name:'Analytics preferences'})
  const reopen = page.locator('footer').getByRole('button',{name:'Analytics',exact:true})
  await preferences.getByRole('button',{name:'No',exact:true}).click()
  await expect(preferences).toBeHidden()
  await expect(reopen).toHaveCSS('position','static')
  await expect(reopen).not.toBeInViewport()
  await reopen.click()
  await expect(preferences).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(preferences).toBeHidden()
  await expect(reopen).toBeFocused()
  await reopen.click()
  await preferences.getByRole('button',{name:'Yes'}).click()
  await expect(reopen).toBeFocused()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('storage restrictions leave a usable site with analytics off', async ({page}) => {
  const requests = []
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new Error('Read only') }
  })
  page.on('request',r=>{if(/googletagmanager|google-analytics|connect\.facebook/.test(r.url()))requests.push(r.url())})
  await page.goto('/pricing')
  const preferences = page.getByRole('region',{name:'Analytics preferences'})
  await preferences.getByRole('button',{name:'Yes',exact:true}).click()
  await expect(preferences.getByRole('status')).toContainText('Analytics is off')
  await preferences.getByRole('button',{name:'No',exact:true}).click()
  await expect(preferences).toBeHidden()
  await page.locator('.budget-hours button[data-hours="3"]').click()
  await expect(page.locator('#budget-total')).toContainText('$300')
  expect(requests).toEqual([])
})

test('every studio photo renders after a mid-scroll phone rotation', async ({page}) => {
  const failed = []
  page.on('response',r=>{if(r.request().resourceType()==='image' && r.status()>=400)failed.push(r.url())})
  await page.setViewportSize({width:390,height:844})
  await page.goto('/studio')
  const images = page.locator('.rooms-gallery-photo img')
  await expect(images).toHaveCount(12)
  for (const width of [390,844,320,1440]) {
    await page.setViewportSize({width,height:width===844?390:820})
    await images.first().scrollIntoViewIfNeeded()
    await images.nth(6).scrollIntoViewIfNeeded()
    await images.last().scrollIntoViewIfNeeded()
    await expect.poll(()=>images.evaluateAll(list=>list.filter(i=>i.complete&&i.naturalWidth>0).length)).toBe(12)
    await expect.poll(()=>images.last().evaluate(i=>Number(getComputedStyle(i).opacity))).toBeGreaterThan(.99)
  }
  expect(failed).toEqual([])
})

test('38 static share previews match the route, have descriptions and exist', async ({request}) => {
  // Preview builds deliberately omit public sitemap URLs.
  test.skip(process.env.QA_RELEASE_MODE !== 'production')
  const html = await readFile('dist/sitemap.xml', 'utf8')
  const paths = [...html.matchAll(/<loc>([^<]*)<\/loc>/g)].map(m=>new URL(m[1]).pathname)
  expect(paths).toHaveLength(38)
  const seen = new Set()
  for (const path of paths) {
    const doc = await (await request.get(path)).text()
    const card = production + '/images/share/' + (path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')) + '.jpg'
    for (const k of ['og:image', 'twitter:image']) {
      expect(doc, path).toContain('"' + k + '" content="' + card + '"')
      expect(doc, path).toMatch(new RegExp('"' + k + ':alt" content="[^"]{4,}"'))
    }
    for(const [k,v] of [['width','1200'],['height','630']])expect(doc).toContain('"og:image:'+k+'" content="'+v+'"')
    const file = await request.get(new URL(card).pathname)
    expect(file.status()).toBe(200)
    expect(file.headers()['content-type']).toContain('image/jpeg')
    expect((await file.body()).byteLength).toBeGreaterThan(5000)
    seen.add(card)
  }
  expect(seen.size).toBe(38)
})

test('quote, included deposit and package requests are editable and addressed only to the studio', async ({page})=>{
  await page.goto('/pricing')
  for(const hours of [2,3,4,5]){
    await page.locator('.budget-hours [data-hours="'+hours+'"]').click()
    const total = page.locator('#budget-total')
    if (hours===5) {
      await expect(total).toContainText('Block rate')
      await expect(total).not.toContainText('$')
    } else {
      await expect(total.locator('strong')).toHaveText('$'+hours*100)
      await expect(total.locator('p')).toContainText('deposit would be $'+hours*50+', included')
    }
    const draft=new URL(await page.locator('.session-budget a[href^="mailto:"]').getAttribute('href'))
    expect(draft.pathname).toBe(recipient)
    expect(draft.searchParams.get('subject')).toContain(hours+(hours===5?'+':'')+' hours')
    if(hours===5)expect(draft.searchParams.get('body')).toContain('current block rate')
  }
  const tiers=page.locator('a[data-rate]:not(.session-budget a)')
  await expect(tiers).toHaveCount(4)
  const checked = new Set()
  for (const a of await tiers.all()){
    const uri=new URL(await a.getAttribute('href'))
    expect(uri.protocol).toBe('mailto:')
    expect(uri.pathname).toBe(recipient)
    expect([...uri.searchParams.keys()]).toEqual(['subject','body'])
    expect(uri.searchParams.get('body')).toContain('Preferred dates')
    checked.add(uri.searchParams.get('subject'))
  }
  expect(checked.size).toBe(4)
})

test('each project opens an appropriate planner with a matching price',async({page})=>{
  for(const [slug,value] of Object.entries({
    'music-production':'$500','rap-recording':'$100','band-recording':'$100',
    'artist-development':'consultation','mixing-mastering':'$150','r-and-b':'$100',
    'singer-songwriter':'$100',podcasts:'$100',audiobooks:'$100',voiceover:'$100'
  })){
    await page.goto('/services/'+slug)
    const guide=page.locator('main .service-spread .guide-shortcut')
    const desired=await guide.getAttribute('data-session')
    const uri=new URL(await page.locator('main .service-lead a[href^="mailto:"]').getAttribute('href'))
    expect(uri.pathname).toBe(recipient)
    expect(uri.searchParams.get('body')).toContain('Preferred dates')
    await guide.click()
    await expect(page.locator('.guide-keys [aria-pressed=true]')).toHaveAttribute('data-session',desired)
    await expect(page.locator('.guide-rate')).toContainText(value)
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',/\/book$/)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content',/\/images\/share\/book\.jpg$/)
  }
})

test('four source reviews use the verified destinations and provide accessible link text',async({page})=>{
  await page.goto('/reviews')
  const quotes=page.locator('main a.studio-review')
  await expect(quotes).toHaveCount(4)
  expect((await quotes.evaluateAll(as=>as.map(a=>a.href.split('/').pop()))).sort()).toEqual(
    ['Db6zSnZPYQb1UbH16','orQWdnME51QqAPSt8','YRmtKmyJuTS3xD6z8','8S3L5SMP1UhWJXEX7'].sort())
  for(const a of await quotes.all()){
    await expect(a).toHaveAccessibleName(/Read on Google Maps \(opens in a new tab\)/)
    await expect(a.locator('blockquote')).toHaveAttribute('cite',await a.getAttribute('href'))
  }
})

test('copy fallback displays a selectable address without access to the clipboard',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.goto('/book')
  await page.locator('.copy-address button').click()
  await expect(page.locator('.copy-address [role="status"]')).toHaveText(recipient)
})

// Use a fake origin backed exclusively by the loopback artifact. Close the network
// before simulating a consenting browser. Nothing reaches a provider or mail app.
test('consent gates the tag and records only allowlisted attribution and intent', async({page,context,request,baseURL})=>{
  test.skip(process.env.QA_RELEASE_MODE!=='production')
  expect(['127.0.0.1','localhost']).toContain(new URL(baseURL).hostname)
  const loads=[], outside=[]
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url())
    if (url.origin===production && route.request().method()==='GET') {
      const response=await request.get(new URL(url.pathname,baseURL).href,{maxRedirects:0})
      return route.fulfill({response})
    }
    if(url.hostname==='www.googletagmanager.com' && url.pathname==='/gtm.js'){
      loads.push(url.searchParams.get('id'))
      return route.fulfill({contentType:'text/javascript',body:'/* local measurement stub */'})
    }
    outside.push(url.origin);return route.abort()
  })
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'webdriver',{get:()=>false})
    Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.resolve()}})
    document.addEventListener('click',e=>{
      const a=e.target.closest('a')
      if(a && (a.protocol==='mailto:'||a.origin!==location.origin))e.preventDefault()
    },true)
  })
  const button=name=>page.getByRole('button',{name,exact:true})
  const actions=()=>page.evaluate(()=>(window.dataLayer||[]).filter(a=>a[0]==='event').map(a=>[a[1],a[2]]))
  await page.goto(production+'/services/music-production?via=instagram-story&piece=lmg-02&private=secret-text')
  await button('No').click()
  await page.locator('.service-lead a[href^="mailto:"]').click()
  expect(loads).toEqual([])
  expect(await actions()).toEqual([])
  await page.reload()
  await button('Analytics').click()
  await button('Yes').click()
  await expect.poll(()=>loads.length).toBe(1)
  await page.locator('.service-lead a[href^="mailto:"]').click()
  await page.locator('main .service-spread .guide-shortcut').click()
  await button('Pro details').click()
  await page.locator('.guide-email').click()
  await page.locator('.copy-address button').click()
  await expect(page.locator('.copy-address [role=status]')).toHaveText('Copied')
  await page.locator('.guide-links a[href="/pricing"]').first().click()
  await page.locator('.budget-hours button[data-hours="3"]').click()
  await page.locator('.session-budget a[data-rate]').click()
  const events=await actions()
  expect(events.map(([name])=>name)).toEqual(['session_email_click','session_guide_open','session_guide_choice','session_email_click','studio_email_copy','studio_rate_check','session_email_click'])
  expect(events[0][1]).toMatchObject({content_type:'music-production',page_path:'/services/music-production'})
  expect(events[3][1]).toMatchObject({content_type:'production',method:'pro',page_path:'/book'})
  expect(events[6][1]).toMatchObject({content_type:'hourly',time_block:'3',page_path:'/pricing'})
  for(const [,fields] of events)expect(fields).toMatchObject({discovery_source:'instagram-story',content_group:'lmg-02',page_referrer:''})
  expect(JSON.stringify(events)).not.toMatch(/@|mailto|secret-text|\?|Preferred dates|subject=/)
  expect(loads).toEqual(['GTM-PP6RZB73'])
  await button('Analytics').click()
  await Promise.all([page.waitForEvent('load'),button('No').click()])
  await page.locator('.budget-hours button[data-hours="2"]').click()
  expect(await actions()).toEqual([])
  expect(loads).toHaveLength(1)
  expect(outside).toEqual([])
})

test('the catalog separates engineer-only rates, fixed packages, mixing minimum and custom quotes',async({page})=>{
  await page.goto('/pricing')
  const catalog=await page.locator('#jsonld-pricing-catalog').evaluate(e=>JSON.parse(e.textContent))
  expect(catalog.itemListElement).toHaveLength(14)
  const rate=n=>catalog.itemListElement.find(x=>x.name===n)
  expect(rate('Recording + Mixing')).toMatchObject({
    priceSpecification:{price:100,unitCode:'HUR',priceCurrency:'USD'},eligibleQuantity:{minValue:2,unitCode:'HUR'}
  })
  expect(rate('Album Package').priceSpecification).toMatchObject({price:2900})
  expect(rate('Mixing').priceSpecification).toMatchObject({minPrice:150})
  expect(rate('Mixing').priceSpecification.price).toBeUndefined()
  expect(rate('Custom Production').priceSpecification.price).toBe(500)
  expect(rate('Mastering').priceSpecification.price).toBe(30)
  for(const [room,amount] of [['A',55],['B',45]]){
    const item=rate('Freelance Rate, Room '+room)
    expect(item.priceSpecification).toMatchObject({unitCode:'HUR',price:amount})
    expect(item.description).toContain('freelance engineers')
    expect(item.eligibleQuantity).toBeUndefined()
  }
  for(const item of ['Listening Parties','Graphic Design'])expect(rate(item).priceSpecification).toBeUndefined()
  const requests=page.locator('.item-request')
  await expect(requests).toHaveCount(10)
  const subjects=new Set()
  for(const request of await requests.all()){
    const uri=new URL(await request.getAttribute('href'))
    expect(uri.pathname).toBe(recipient)
    expect(uri.protocol).toBe('mailto:')
    const key=uri.searchParams.get('subject').replace(/ inquiry$/,'')
    await expect(request).toContainText(key)
    expect(rate(key)).toBeDefined()
    expect([...uri.searchParams.keys()]).toEqual(['subject','body'])
    subjects.add(key)
  }
  expect(subjects.size).toBe(10)
})

test('a podcast choice remains in the editable email and never carries over to another session',async({page})=>{
  await page.setViewportSize({width:320,height:700})
  await page.goto('/')
  await page.locator('main .show-interview').click()
  await expect(page.locator('h1')).toContainText('Podcast Recording Studio in Dallas')
  await page.locator('.service-spread .guide-shortcut').click()
  const uri=async()=>new URL(await page.locator('.guide-email').getAttribute('href'))
  await page.locator('.episode-options select').first().selectOption({index:4})
  await page.locator('.episode-options select').last().selectOption({index:2})
  expect((await uri()).searchParams.get('body')).toContain('Remote guest, please confirm the setup')
  expect((await uri()).searchParams.get('body')).toContain('A quote for an edited episode')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy()
  await page.getByRole('button',{name:'Pro details'}).click()
  expect((await uri()).searchParams.get('body')).toContain('Remote guest')
  expect(await page.evaluate(()=>JSON.stringify([location.href,window.dataLayer,{...localStorage},{...sessionStorage}]))).not.toMatch(/Remote guest|an edited episode/)
  await page.locator('.guide-keys button[data-session="song"]').click()
  expect((await uri()).searchParams.get('body')).not.toMatch(/Remote guest|an edited episode/)
  await expect(page.locator('.episode-options')).toHaveCount(0)
})
