import { test, expect } from '@playwright/test'
import { publicRoutes } from './public-routes.mjs'
for (const width of [390,1440]) test('service handoffs and prices at '+width, async ({page}) => {
  await page.setViewportSize({width,height:850})
  const paths = publicRoutes.filter(x=>x.startsWith('/services/'))
  expect(paths).toHaveLength(10)
  await page.goto('/services')
  for(const path of paths) expect(await page.locator(`main a[href="${path}"]`).count()).toBeGreaterThan(0)
  const subjects=new Set()
  for (const path of paths) {
    await page.goto(path)
    const links=await page.locator('main a[data-legacy-event="booking_start"]').evaluateAll(as=>as.map(a=>a.href))
    const email=new URL(links[0])
    expect(email.pathname).toBe('mz@legacymusicgroup.com')
    expect(links.filter(x=>x===links[0]).length).toBeGreaterThanOrEqual(2)
    expect(email.searchParams.get('subject')).toMatch(/inquiry$/)
    subjects.add(email.searchParams.get('subject'))
    const schema=await page.locator('script[type="application/ld+json"]').evaluateAll(es=>es.map(e=>JSON.parse(e.textContent)).find(s=>s['@type']==='Service'))
    expect(new URL(schema.url).pathname).toBe(path)
    if (['/services/music-production','/services/mixing-mastering'].includes(path)) expect(schema.offers).toBeUndefined()
    await expect(page.locator('main a.studio-review')).toHaveCount(1)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  }
  expect(subjects.size).toBe(paths.length)
})
