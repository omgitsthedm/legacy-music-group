import {test, expect} from '@playwright/test'

test.use({ viewport:{width:390,height:844}, reducedMotion:'no-preference' })

test('the opening print is immediate and the B Room follows scroll in either direction', async ({page}) => {
  await page.goto('/')
  const first=page.locator('.studio-entry img')
  await expect(first).toHaveCSS('opacity','1')
  await expect(first).toHaveAttribute('fetchpriority','high')
  const print=page.locator('.arrival-room-window img')
  await expect(print).toHaveAttribute('data-photo-entry','scroll')
  const move=ratio=>print.evaluate(async (img,ratio)=>{
    const box=img.getBoundingClientRect()
    scrollTo({top:scrollY+box.top-innerHeight+box.height*ratio,behavior:'instant'})
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    return Number(getComputedStyle(img).opacity)
  },ratio)
  const early=await move(.14),middle=await move(.32)
  expect(early).toBeGreaterThan(.1)
  expect(middle).toBeGreaterThan(early)
  expect(middle).toBeLessThan(1)
  expect(await move(.85)).toBe(1)
  expect(await move(.14)).toBeCloseTo(early,1)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(print).toHaveCSS('opacity','1')
  await expect(page.locator('[data-photo-entry]')).toHaveCount(0)
})

test('a jump ahead of a slow download gets a decoded photo and a short dissolve',async({page})=>{
  let release
  const gate=new Promise(resolve=>{release=resolve})
  await page.route('**/lounge-wide-*.webp',async route=>{await gate;await route.continue()})
  await page.goto('/',{waitUntil:'domcontentloaded'})
  const photo=page.locator('.glass-image img')
  await expect(photo).toHaveAttribute('data-photo-entry','waiting')
  await photo.evaluate(img=>img.scrollIntoView({block:'center',behavior:'instant'}))
  await expect(photo).toHaveAttribute('loading','eager')
  release()
  await expect(photo).toHaveAttribute('data-photo-entry','dissolve')
  await expect(photo).toHaveCSS('opacity','1')
  expect(await photo.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0)
})

test('without view timelines, gallery prints dissolve once and remain usable',async({page})=>{
  await page.addInitScript(()=>{
    const supports=CSS.supports.bind(CSS)
    CSS.supports=(...args)=>args[0].startsWith('animation-timeline:')?false:supports(...args)
  })
  await page.goto('/studio/')
  const photo=page.locator('.rooms-gallery-photo img').nth(3)
  await photo.scrollIntoViewIfNeeded()
  await expect(photo).toHaveAttribute('data-photo-entry','dissolve')
  await expect(photo).toHaveCSS('opacity','1')
  await photo.click()
  await expect(page.getByRole('button',{name:'Close photograph',exact:true})).toBeVisible()
})
