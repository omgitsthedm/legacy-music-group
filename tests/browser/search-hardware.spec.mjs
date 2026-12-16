import { test, expect } from '@playwright/test';

test('the real rack is never digitally relit or moved',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/#control-room')
 const photo=page.locator('#control-room .rack-window img');await expect(photo).toBeInViewport()
 await expect(photo).toHaveCSS('transform','none');await expect(photo).toHaveCSS('filter','none')
 await expect(page.locator('#control-room .rack-window svg,#control-room canvas')).toHaveCount(0)
 await expect(page.locator('#control-room .rack-legend')).toContainText('The outboard rack')
 await expect(page.locator('#control-room .bay-print')).toBeVisible()
});
test('quiet and keyboard-accessible equipment in reduced motion and persistent Pause',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/#control-room');await expect(page.locator('.bay-print')).toHaveAttribute('data-motion','still')
 await page.emulateMedia({reducedMotion:'no-preference'});await page.getByRole('button',{name:'Pause motion',exact:true}).click()
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-motion-paused','');await expect(page.locator('.bay-print')).toHaveAttribute('data-motion','still')
 const link=page.locator('#control-room').getByRole('link',{name:'Equipment list'});await link.focus();await page.keyboard.press('Enter');await expect(page.getByRole('heading',{level:1})).toHaveText('Studio Gear')
});
test('photograph, flat diagram, caption and equipment link survive every crop',async({page})=>{
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});await page.goto('/#control-room')
  const rack=page.locator('#control-room .rack-window img');await expect.poll(()=>rack.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true)
  const diagram=page.locator('#control-room .bay-print');expect((await diagram.boundingBox()).width).toBeGreaterThan(100)
  expect((await page.locator('#control-room').getByRole('link',{name:'Equipment list'}).boundingBox()).height).toBeGreaterThanOrEqual(44)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 }
});
test('content remains useful without JavaScript',async({browser,baseURL})=>{
 const context=await browser.newContext({javaScriptEnabled:false,baseURL});const page=await context.newPage();
 await page.goto('/music');await expect(page.getByRole('heading',{level:1})).toHaveText('Music recording');
 const draft = new URL(await page.locator('main a[href^="mailto:"]').first().getAttribute('href'))
   expect(draft.protocol).toBe('mailto:')
   expect(draft.pathname).toBe('mz@legacymusicgroup.com')
   expect(draft.searchParams.get('subject')).toBe('Music session in Dallas')
   expect(draft.searchParams.get('body')).toContain('Preferred dates:')
   expect([...draft.searchParams.keys()]).toEqual(['subject','body'])
 await context.close();
});
