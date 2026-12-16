import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function putCableAt(page,fraction) {
  await page.locator('.patch-art').evaluate((e,f) => {
    const r=e.getBoundingClientRect();
    window.scrollTo({top:scrollY+r.top+r.height*.48-document.documentElement.clientHeight*f,behavior:'instant'});
  },fraction);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
}
test('the six spreads follow one session; the flat patchbay diagram stays beside the actual rack',async({page})=>{
  await page.goto('/');
  expect(await page.locator('[data-beat]').evaluateAll(els=>els.map(e=>e.dataset.beat))).toEqual(['enter','begin','record','lounge','route','room']);
  await expect(page.locator('#b-room .arrival-room-window img')).toHaveAttribute('src',/b-room-entry/);
  await expect(page.locator('.patch-art')).toHaveCount(1);
  await expect(page.locator('#control-room .patch-art')).toHaveCount(1);
  await expect(page.locator('#listen-back .playback-frame > .room-frame img')).toHaveAttribute('src',/property\/control-room-wide-/);
  for(const width of [320,390,768,834,1440]){
    await page.setViewportSize({width,height:900});await putCableAt(page,.52);
    const stage=page.locator('.patch-art'),rack=page.locator('.desk-print .rack-window');
    await expect(stage.locator('.bay-plug')).toBeAttached();
    const a=await stage.boundingBox(),b=await rack.boundingBox();
    expect(a.width).toBeGreaterThan(110);expect(a.width).toBeLessThan(440);
    expect(a.x).toBeGreaterThanOrEqual(0);expect(a.x+a.width).toBeLessThanOrEqual(width+1);
    expect(a.height/a.width).toBeCloseTo(148/440,2);
    expect(width<=680?a.y>=b.y+b.height-2:a.x>=b.x+b.width-2).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  }
  for(const [route,target,label] of [['/music','session-services','Explore music sessions'],['/spoken-word','session-services','Explore voice sessions'],['/studio','studio-photos','View studio photographs']]){
    const assets=[];const save=r=>{if(r.url().includes('/materials/patch-lead/'))assets.push(r.url())};page.on('request',save);
    await page.goto(route);await expect(page.locator('.patch-art,.patch-transition,[data-cord-socket]')).toHaveCount(0);
    const link=page.getByRole('link',{name:label,exact:true});await link.focus();await page.keyboard.press('Enter');
    await expect.poll(()=>page.evaluate(()=>location.hash)).toBe('#'+target);await expect(page.locator('#'+target)).toBeInViewport();
    expect(assets).toEqual([]);page.off('request',save);
  }
});
test('choosing a song or script carries the same project to the photograph, desk and email',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');
  const offer=page.locator('#listen-back a[data-legacy-event="booking_start"]');
  await expect(offer).toHaveAttribute('href','mailto:mz@legacymusicgroup.com?subject=Studio%20session%20request');
  const script=page.getByRole('link',{name:'Follow a script'});await script.focus();await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#at-the-mic$/);await expect(page.locator('#at-the-mic')).toBeFocused();
  await expect(page.locator('.mic-window img')).toHaveAttribute('src',/vocal-booth-red/);
  await expect(page.locator('.desk-intro > p')).toContainText('mark the spot during playback');await expect(page.locator('#listen-back')).toContainText('sample page');
  await expect(offer).toHaveAttribute('href','mailto:mz@legacymusicgroup.com?subject=Narration%20or%20voiceover%20session');
  await page.getByRole('link',{name:'Follow a song'}).click();await expect(page.locator('.mic-window img')).toHaveAttribute('src',/vocal-mic-violet/);
  await expect(page.locator('.desk-intro > p')).toContainText('solo a part');await expect(offer).toHaveAttribute('href','mailto:mz@legacymusicgroup.com?subject=Music%20recording%20session');
  expect(errors).toEqual([]);
});
test('the listening chapter plays back only the notes explicitly played on this visit',async({page})=>{
  await page.addInitScript(()=>{
    const Native=window.AudioContext;window.__tune=[];
    window.AudioContext=class extends Native{
      createOscillator(){const osc=super.createOscillator(),start=osc.start.bind(osc);osc.start=(when)=>{window.__tune.push(Math.round(osc.frequency.value*100)/100);start(when)};return osc}
    };
  });
  await page.goto('/');const back=page.getByRole('button',{name:'Play back my notes'});
  await expect(back).toHaveCount(0);await expect.poll(()=>page.evaluate(()=>window.__tune.length)).toBe(0);
  await page.getByRole('button',{name:'Play C',exact:true}).click();
  await page.getByRole('button',{name:'Play E',exact:true}).click();
  await page.getByRole('button',{name:'Play G',exact:true}).click();
  const pitches=()=>page.evaluate(()=>window.__tune.filter((_,i)=>i%3===0));
  await expect.poll(pitches).toEqual([261.63,329.63,392]);
  await page.getByRole('link',{name:'Follow a script'}).click();await expect(back).toHaveCount(0);
  await page.getByRole('link',{name:'Follow a song'}).click();await back.scrollIntoViewIfNeeded();
  await expect.poll(pitches).toEqual([261.63,329.63,392]);
  await back.click();await expect.poll(pitches).toEqual([261.63,329.63,392,261.63,329.63,392]);
  await page.getByRole('button',{name:'Stop playback'}).click();await expect(back).toBeVisible();
  await page.reload();await expect(back).toHaveCount(0);await expect.poll(pitches).toEqual([]);
});
test('the illustrated patch moves forward and backwards on the same plane without rendering assets',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.setViewportSize({width:390,height:844})
 const assets=[];page.on('request',r=>{if(r.url().includes('/materials/patch-lead/'))assets.push(r.url())});await page.goto('/')
 const stage=page.locator('.bay-print');await expect(stage).toHaveAttribute('data-motion','scroll')
 for(const [f,value] of [[.88,'0'],[.57,/^[56]$/],[.26,'12'],[.57,/^[56]$/],[.88,'0']]){
  await putCableAt(page,f);await expect(stage).toHaveAttribute('data-pose',value)
 }
 expect(assets).toEqual([]);await expect(stage.locator('canvas,image,filter,linearGradient,radialGradient')).toHaveCount(0)
});
test('system reduced motion, saved Pause and data saver keep a seated, silent patch diagram',async({browser,baseURL})=>{
 for(const mode of ['system','pause','save']){
  const c=await browser.newContext({baseURL,reducedMotion:mode==='system'?'reduce':'no-preference',viewport:{width:390,height:844}})
  try{await c.addInitScript(which=>{if(which==='pause')localStorage.setItem('legacy-motion','reduce');if(which==='save')Object.defineProperty(navigator,'connection',{configurable:true,value:{saveData:true}})},mode)
   const page=await c.newPage();await page.goto('/');const stage=page.locator('.bay-print');await expect(stage).toHaveAttribute('data-motion','still')
   for(const f of [.62,.26,.7]){await putCableAt(page,f);await expect(stage).toHaveAttribute('data-pose','12')}
   await expect(stage).toBeVisible()
  }finally{await c.close()}
 }
});
test('keys stay silent until played, produce a real decaying note and release audio on navigation',async({page})=>{
  await page.addInitScript(()=>{
    const Native=window.AudioContext;window.__keysAudio=[];
    window.AudioContext=class extends Native{
      constructor(...args){super(...args);const monitor=this.createAnalyser();monitor.fftSize=2048;
        const silent=this.createGain();silent.gain.value=0;monitor.connect(silent);silent.connect(this.destination);
        const row={ctx:this,peak:0};window.__keysAudio.push(row);
        const samples=new Float32Array(monitor.fftSize);
        const sampler=setInterval(()=>{if(this.state==='closed'){clearInterval(sampler);return}monitor.getFloatTimeDomainData(samples);for(const n of samples)row.peak=Math.max(row.peak,Math.abs(n))},12);
        const gain=this.createGain.bind(this);
        this.createGain=()=>{const g=gain();g.connect(monitor);return g};
      }
    };
  });
  await page.goto('/');const piano=page.getByRole('group',{name:'Play the studio keys'});
  await piano.scrollIntoViewIfNeeded();
  expect(await page.evaluate(()=>window.__keysAudio.length)).toBe(0);
  await expect(piano.getByRole('button')).toHaveCount(8);
  const key=piano.getByRole('button',{name:'Play C',exact:true});
  await key.focus();await page.keyboard.press('Enter');await expect(piano).toHaveAttribute('data-ringing','');
  await expect(key).toHaveAttribute('data-note-on','');
  await expect.poll(()=>page.evaluate(()=>window.__keysAudio[0].peak)).toBeGreaterThan(.002);
  await expect(piano).not.toHaveAttribute('data-ringing','',{timeout:3500});
  const scan=await new AxeBuilder({page}).include('.story-b-room').withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();expect(scan.violations).toEqual([]);
  await piano.getByRole('button',{name:'Play F sharp',exact:true}).click();
  await page.locator('.story-b-room').getByRole('link',{name:'View the studio'}).click();await expect(page).toHaveURL(/\/studio$/);
  await expect.poll(()=>page.evaluate(()=>window.__keysAudio[0]?.ctx.state)).toBe('closed');
});
test('optional room photograph opens voice sessions and never gates booking',async({page,browser,baseURL})=>{
  await page.goto('/');await page.getByRole('link',{name:'Visit the vocal booth'}).click();
  await expect(page).toHaveURL(/\/spoken-word$/);
  await expect(page.locator('main a[data-legacy-event="booking_start"]').first()).toHaveAttribute('href',/^mailto:mz@legacymusicgroup\.com/);
  const c=await browser.newContext({baseURL,javaScriptEnabled:false});try{
    const tab=await c.newPage();await tab.goto('/');await expect(tab.locator('h1')).toHaveText('Music and voice in Deep Ellum.');
    await expect(tab.locator('main a[href^="mailto:"]').first()).toBeVisible();
    await expect(tab.getByRole('link',{name:'Visit the vocal booth'})).toHaveAttribute('href','/spoken-word');
    await expect(tab.getByRole('group',{name:'Play the studio keys'})).toHaveCount(0);
    await tab.getByRole('link',{name:'Follow a script'}).click();await expect(tab).toHaveURL(/\/spoken-word$/);
  }finally{await c.close()}
});
