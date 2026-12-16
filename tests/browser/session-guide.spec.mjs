import {test, expect} from '@playwright/test'
for(const width of [320,390,768,1440])test('session guide and editable inquiries '+width,async({page,request})=>{
 await page.setViewportSize({width,height:860})
 await page.goto('/book?session=voice')
 await expect(page.locator('.guide-keys button[aria-pressed=true]')).toHaveText('Record voiceover')
 const keys=page.locator('.guide-keys button')
 await expect(keys).toHaveCount(9)
 const messages=new Set()
 for(const k of await keys.all()){
  await k.click()
  const label=await k.innerText()
  const target=await page.locator('.guide-note a').first().getAttribute('href')
  expect((await request.get(target,{maxRedirects:0})).status()).toBe(200)
  for(const mode of ['First time','Pro details']){
   await page.getByRole('button',{name:mode,exact:true}).click()
   const mail=new URL(await page.locator('.guide-email').getAttribute('href'))
   expect(mail.protocol).toBe('mailto:')
   expect(mail.pathname).toBe('mz@legacymusicgroup.com')
   expect(mail.searchParams.get('subject')).toContain(label)
   messages.add(mail.searchParams.get('body'))
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  }
 }
 expect(messages.size).toBe(18)
 await page.goto('/book?session=unknown')
 await expect(page.locator('.guide-keys button[aria-pressed=true]')).toHaveText('Record a song')
 await page.locator('.guide-keys button').nth(1).press('Space')
 await expect(page.locator('#guide-answer')).toContainText('Who’s playing?')
})
