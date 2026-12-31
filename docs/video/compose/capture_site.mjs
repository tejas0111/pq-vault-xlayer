// Captures the live PQ Vault site (1920x1080 viewport, DPR 2) into assets/site/: hero, gate, vault-lower, security, security-lower, docs.
// Usage: node capture_site.mjs   (needs Playwright; SITE_OUT overrides the output folder)
import { chromium } from 'playwright';
import fs from 'fs';
const out = process.env.SITE_OUT || '/home/tejas/Downloads/pq-vault/docs/video/assets/site';
fs.mkdirSync(out, {recursive:true});
const browser = await chromium.launch({headless:true});
const ctx = await browser.newContext({viewport:{width:1920,height:1080}, deviceScaleFactor:2});
const page = await ctx.newPage();
await page.goto('https://tejas0111.github.io/pq-vault-xlayer/', {waitUntil:'networkidle', timeout:60000});
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2500);

// Vault tab
await page.screenshot({path:`${out}/hero.png`});
// find elements
const boxes = await page.evaluate(() => {
  const find = (needle) => {
    const els = [...document.querySelectorAll('*')].filter(e => (e.innerText||'').includes(needle));
    // smallest area
    let best=null, ba=1e12;
    for (const e of els){ const r=e.getBoundingClientRect(); const a=r.width*r.height; if(a>0 && a<ba){ba=a;best=e;} }
    if(!best) return null;
    let el=best; // climb to card-ish parent with border-radius
    for(let i=0;i<6;i++){ const cs=getComputedStyle(el); if(parseFloat(cs.borderRadius)>8 && el.getBoundingClientRect().width>250) break; el=el.parentElement; if(!el) break; }
    const r=(el||best).getBoundingClientRect();
    return {x:r.x,y:r.y,w:r.width,h:r.height, scrollY: window.scrollY};
  };
  return {gate:find('WITHDRAWAL GATE'), proofbar:find('LIVE ON X LAYER'), keycard:find('FACTOR 02')};
});
console.log(JSON.stringify(boxes));
const sy = await page.evaluate(() => document.documentElement.scrollHeight);
// scroll to bottom area
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await page.waitForTimeout(900);
await page.screenshot({path:`${out}/vault-lower.png`});
// gate element shot
await page.evaluate(() => window.scrollTo(0,0)); await page.waitForTimeout(700);
const g = boxes.gate;
if (g && g.w>100){ await page.screenshot({path:`${out}/gate.png`, clip:{x:g.x-10,y:g.y-10,width:g.w+20,height:g.h+20}}); console.log('gate clip', g); }

// Security tab
await page.getByRole('button', {name:/Security/}).first().click();
await page.waitForTimeout(900);
await page.evaluate(() => window.scrollTo(0,0)); await page.waitForTimeout(400);
await page.screenshot({path:`${out}/security.png`});
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
await page.waitForTimeout(900);
await page.screenshot({path:`${out}/security-lower.png`});

// Docs tab
await page.getByRole('button', {name:/Docs/}).first().click();
await page.waitForTimeout(900);
await page.evaluate(() => window.scrollTo(0,0)); await page.waitForTimeout(400);
await page.screenshot({path:`${out}/docs.png`});

// Rotation tab (empty state) — skip
await browser.close();
console.log('done');
