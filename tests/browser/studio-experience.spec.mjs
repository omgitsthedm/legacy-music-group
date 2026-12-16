import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const width of [390, 834, 1440]) test(`material themes, navigation and gallery at ${width}px`, async ({page}) => {
 await page.setViewportSize({width,height:900});
 await page.goto('/');
 await page.evaluate(()=>document.fonts.ready);
 await page.getByRole('button',{name:'No',exact:true}).click();
 for (const [selector,color] of [['.mic-chapter','#523444'],['.desk-chapter','#e1d5bd'],['.warm-close','#d9a487'],['.warm-arrival','#f1e5cd']]) {
  await page.locator(selector).evaluate(el=>window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY));
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content',color);
  await expect.poll(()=>page.evaluate(()=>{
   const nav=document.querySelector('nav[aria-label="Primary"]');
   const body=getComputedStyle(document.body).backgroundColor;
   return body===getComputedStyle(document.documentElement).backgroundColor&&body===getComputedStyle(nav).backgroundColor;
  })).toBe(true);
  const nav = await page.locator('nav[aria-label="Primary"]').evaluate(el=>({ink:getComputedStyle(el).color,background:getComputedStyle(el).backgroundColor}));
  expect(nav.ink).toBe(selector==='.mic-chapter'?'rgb(248, 241, 227)':'rgb(52, 43, 36)');
  const scan = await new AxeBuilder({page}).include('nav[aria-label="Primary"]').withTags(['wcag2a','wcag2aa']).analyze();
  expect(scan.violations).toEqual([]);
 }
 await page.goto('/studio');
 await expect(page.getByRole('button',{name:/^Enlarge/})).toHaveCount(12);
 await page.getByRole('button',{name:'Details',exact:true}).click();
 await expect(page.getByRole('button',{name:/^Enlarge/})).toHaveCount(5);
 const opener = page.getByRole('button',{name:'Enlarge At the microphone',exact:true});
 await opener.click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await expect(page.getByRole('button',{name:'Close photograph',exact:true})).toBeFocused();
 await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog')).not.toBeVisible();
 await expect(opener).toBeFocused();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('photographs stay still as the leads advance, and motion preferences persist on navigation',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.setViewportSize({width:1440,height:1000});await page.goto('/')
 await page.getByRole('button',{name:'No',exact:true}).click()
 const pic=page.locator('.arrival-room-window img'),leads=page.locator('.journey-cables')
 await expect(pic).toHaveCSS('transform','none');await expect(leads).toHaveAttribute('data-draw','follow')
 await pic.scrollIntoViewIfNeeded();await page.mouse.move(215,240);await page.mouse.wheel(0,350);await expect(pic).toHaveCSS('transform','none')
 await page.getByRole('button',{name:'Pause motion',exact:true}).click();await expect(leads).toHaveAttribute('data-draw','static')
 await page.goto('/music');await page.goBack();await expect(leads).toHaveAttribute('data-draw','static');await expect(page.locator('h1')).toBeVisible()
});
test('flat control switches session content with keyboard and buttons',async({page})=>{
 await page.goto('/');
 const dial=page.getByRole('slider',{name:'Choose a music or voice session'});
 await dial.focus();await page.keyboard.press('End');
 await expect(dial).toHaveAttribute('aria-valuetext','Voice');
 await expect(page.getByRole('button',{name:'Voice',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('link',{name:'Explore voice recording',exact:true})).toHaveAttribute('href','/spoken-word');
 await dial.evaluate(el=>window.scrollTo(0,el.closest('section').getBoundingClientRect().top+window.scrollY));
 await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content','#523444');
 await expect(page.locator('.mic-chapter')).toHaveCSS('background-color','rgb(82, 52, 68)');
 await page.getByRole('button',{name:'Music',exact:true}).click();
 await expect(dial).toHaveAttribute('aria-valuetext','Music');
 await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content','#523444');
 await expect(page.getByRole('link',{name:'Explore music recording',exact:true})).toHaveAttribute('href','/music');
});

for(const width of [390,1440])test(`homepage keeps native scrolling at ${width}px without a second scroll driver`, async ({page}) => {
 await page.setViewportSize({width,height:844});
 await page.emulateMedia({reducedMotion:'no-preference'});
 const scripts=[]; page.on('request',request=>{if(request.resourceType()==='script')scripts.push(request.url())});
 await page.goto('/');
 await page.getByRole('button',{name:'No',exact:true}).click();
 await page.mouse.wheel(0,300);
 await page.getByRole('button',{name:'Voice',exact:true}).click();
 await page.waitForTimeout(150);
 await expect(page.getByRole('button',{name:'Voice',exact:true})).toBeInViewport();
 expect(scripts.some(url=>/desktop-motion|analog-deck/.test(url))).toBe(false);
 await expect(page.locator('.analog-deck,canvas')).toHaveCount(0);
 await page.getByRole('button',{name:'Music',exact:true}).click();
 await page.getByRole('link',{name:'Explore music recording',exact:true}).click();
 await expect(page.getByRole('heading',{level:1})).toHaveText('Music recording');
 const draft = new URL(await page.locator('main a[data-legacy-event="booking_start"]').first().getAttribute('href'))
   expect(draft.protocol).toBe('mailto:')
   expect(draft.pathname).toBe('mz@legacymusicgroup.com')
   expect(draft.searchParams.get('subject')).toBe('Music session in Dallas')
   expect(draft.searchParams.get('body')).toContain('Preferred dates:')
   expect([...draft.searchParams.keys()]).toEqual(['subject','body'])
});

test('home wordmark returns to the top even when already on the homepage', async ({page}) => {
 await page.goto('/');
 await page.getByRole('button',{name:'No',exact:true}).click();
 await page.getByRole('link',{name:'Home page for Legacy Music Group',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(0);
 await expect(page.locator('h1')).toBeVisible();
});
