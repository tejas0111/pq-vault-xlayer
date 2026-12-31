// Deterministic frame renderer for the PQ Vault launch film.
// Usage:
//   node render.mjs stills <outDir> <t1> <t2> ...
//   node render.mjs frames <outDir> [workers=4] [start=0] [end=frames]
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FILM = process.env.FILM_HTML
  ? 'file://' + process.env.FILM_HTML
  : 'file://' + path.join(__dirname, 'film.html');
const mode = process.argv[2] || 'stills';

const browser = await chromium.launch({
  headless: true,
  args: ['--force-color-profile=srgb', '--hide-scrollbars', '--disable-lcd-text']
});

async function makePage() {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('PAGEERROR:', e.message));
  await page.goto(FILM, { waitUntil: 'load' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((im) => im.complete ? Promise.resolve() : new Promise((r) => { im.onload = r; im.onerror = r; })));
    if (!window.__ready) throw new Error(window.__error || 'film not ready');
  });
  return page;
}

async function shoot(page, t, file, type = 'png') {
  await page.evaluate((tt) => window.__seek(tt), t);
  if (type === 'jpeg') {
    // Direct CDP capture with optimizeForSpeed is the fastest reliable path in software-rendered headless Chromium.
    if (!page.__cdp) page.__cdp = await page.context().newCDPSession(page);
    const r = await page.__cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, fromSurface: true, optimizeForSpeed: true });
    fs.writeFileSync(file, Buffer.from(r.data, 'base64'));
  } else {
    await page.screenshot({ path: file, type: 'png' });
  }
}

if (mode === 'stills') {
  const outDir = process.argv[3];
  const times = process.argv.slice(4).map(Number);
  fs.mkdirSync(outDir, { recursive: true });
  const page = await makePage();
  const meta = await page.evaluate(() => window.__meta);
  console.log('meta', JSON.stringify(meta));
  for (const t of times) {
    const file = path.join(outDir, `t_${t.toFixed(2).padStart(6, '0')}.png`);
    await shoot(page, t, file);
    console.log('still', t, '->', file);
  }
  await browser.close();
} else {
  const outDir = process.argv[3];
  const workers = Number(process.argv[4] || 4);
  fs.mkdirSync(outDir, { recursive: true });
  const metaPage = await makePage();
  const meta = await metaPage.evaluate(() => window.__meta);
  await metaPage.context().close();
  const N = Math.round(meta.total * meta.fps);
  const start = Number(process.argv[5] || 0);
  const end = Number(process.argv[6] || N);
  console.log(`rendering frames ${start}..${end - 1} (${end - start}) @ ${meta.fps}fps, ${workers} workers`);
  const t0 = Date.now();
  let done = 0;
  const pages = [];
  for (let w = 0; w < workers; w++) pages.push(await makePage());
  async function worker(w) {
    const page = pages[w];
    for (let i = start + w; i < end; i += workers) {
      const t = i / meta.fps;
      const file = path.join(outDir, `f_${String(i).padStart(5, '0')}.jpg`);
      await shoot(page, t, file, 'jpeg');
      done++;
      if (done % 100 === 0) {
        const el = (Date.now() - t0) / 1000;
        console.log(`  ${done}/${end - start} frames, ${(done / el).toFixed(2)} fps, eta ${((end - start - done) / (done / el)).toFixed(0)}s`);
      }
    }
  }
  await Promise.all(pages.map((_, w) => worker(w)));
  console.log(`done ${done} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  await browser.close();
}
