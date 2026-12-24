// Checks the production build. First, with BASE_PATH=/family-dental-clinic/ set: npm run build && npx vite preview --port 4322
// Then: node scripts/check-site.mjs <screenshotDir> [pages|features]. Use the parts to check less at once. For pictures of every page, use shots.mjs.
import { AsyncLocalStorage } from 'node:async_hooks';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const [out, part] = process.argv.slice(2), base = 'http://localhost:4322';
const paths = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>https?:\/\/[^/]+([^<]*)/g)].map((m) => m[1]);
const root = paths[0].slice(0, -1); // the subfolder the site is served from, if any
const gpu = ['--enable-gpu', '--use-angle=metal'];
const [browser, plain] = await Promise.all([chromium.launch({ channel: 'chrome', args: gpu }), chromium.launch({ channel: 'chrome', args: ['--disable-gpu', '--disable-3d-apis'] })]);
let bad = 0;
const ok = (name, pass, extra = '') => { if (!pass) bad++; console.log(pass ? 'ok  ' : 'FAIL', name, extra); };
// Every job closes its pages when it ends, so that 3D does not keep drawing in the background.
const job = new AsyncLocalStorage();
const open = async (b, path, opts = {}) => {
  const context = await b.newContext({ viewport: { width: 1440, height: 860 }, ...opts }), page = await context.newPage(), errors = [];
  job.getStore().push(context);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(base + path); page.errors = errors; return page;
};
const phone = { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true };
const shot = (p, n, fullPage = false) => p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 70, fullPage });
const links = new Set();

const perPage = paths.map((path) => async () => {
  const [d, m] = await Promise.all([open(browser, path), open(browser, path, phone)]);
  await d.waitForTimeout(1800);
  for (const h of await d.$$eval('a[href^="/"]', (a) => a.map((x) => x.getAttribute('href')))) links.add(h);
  const info = await d.evaluate(() => ({ h1: document.querySelectorAll('h1').length, alt: [...document.images].every((i) => i.hasAttribute('alt')), ld: JSON.parse(document.querySelector('[type="application/ld+json"]').textContent)['@graph'].length, canon: document.querySelector('[rel=canonical]').href }));
  const wide = await m.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(path, info.h1 === 1 && info.alt && info.ld > 1 && info.canon.endsWith(path) && wide <= 0 && !d.errors.length && !m.errors.length, [...d.errors, ...m.errors, wide > 0 ? `overflow ${wide}` : ''].join(' ').slice(0, 300));
  await Promise.all([d.close(), m.close()]);
});
const extra = [
  async () => { const p = await open(browser, root + '/', { javaScriptEnabled: false }); const t = await p.locator('body').innerText(); ok('no JavaScript: text and links', ['Enamel', 'Cementum'.toLowerCase(), 'Palladion', '9:30 am', 'Implants'].every((w) => t.includes(w))); await shot(p, 'x-nojs', true); },
  async () => { const p = await open(browser, root + '/', { reducedMotion: 'reduce' }); await p.waitForTimeout(1000); ok('reduced motion: still images only', (await p.$$('[data-ready]')).length === 0 && !p.errors.length); await shot(p, 'x-reduced', true); },
  async () => { const p = await open(plain, root + '/', phone); await p.locator('.show').scrollIntoViewIfNeeded(); await p.waitForFunction(() => !document.documentElement.classList.contains('motion'), null, { timeout: 10000 }).catch(() => {}); ok('no WebGL: still picture, every step readable', (await p.locator('.show .step-text:visible').count()) === 4 && (await p.locator('.show img').isVisible())); await shot(p, 'x-nowebgl'); },
  async () => {
    const sweep = async (p) => {
      const b = await p.locator('.game .stage').boundingBox(), at = (x, y) => p.mouse.move(b.x + b.width * x, b.y + b.height * y, { steps: 14 });
      for (let y = 0.12; y < 0.95; y += 0.08) {
        if ((await p.locator('.score').innerText()) === 'Sparkling clean!') return; await at(0.12, y); await p.waitForTimeout(110); await at(0.88, y); await p.waitForTimeout(110); }
    };
    const p = await open(browser, root + '/kids-dentist/'); await p.waitForSelector('.game [data-ready]'); await sweep(p);
    const text = await p.locator('.score').innerText();
    ok('kids game by mouse, no button', text === 'Sparkling clean!' && !(await p.locator('.game button').count()), text); await shot(p, 'x-clean');
    await p.mouse.move(5, 5); await p.waitForTimeout(6500); ok('sugar bugs come back', (await p.locator('.score').innerText()).startsWith('Brush away'));
    const m = await open(browser, root + '/kids-dentist/', phone); await m.waitForSelector('.game [data-ready]'); await m.locator('.game .stage').scrollIntoViewIfNeeded();
    const b = await m.locator('.game .stage').boundingBox();
    for (const [x, y] of [[0.5, 0.3], [0.33, 0.27], [0.67, 0.28], [0.42, 0.62], [0.6, 0.63]]) { await m.touchscreen.tap(b.x + b.width * x, b.y + b.height * y); await m.waitForTimeout(550); }
    const t = await m.locator('.score').innerText(); ok('kids game by touch', !t.startsWith('Brush away'), t);
  },
  async () => {
    const p = await open(browser, root + '/book/', phone); await p.locator('.chips').first().locator('label').nth(1).click(); await p.locator('.chips').nth(1).locator('label').nth(2).click(); await shot(p, 'x-book', true);
    await p.locator('.booker .button').click(); ok('booking sample', (await p.locator('.booker').innerText()).includes('Nothing was booked'));
  },
  async () => { const p = await open(browser, root + '/'); await p.locator('.links a').nth(1).click(); await p.waitForURL('**/kids-dentist/'); await p.waitForTimeout(400); ok('in-site navigation', (await p.title()).startsWith('Kids dentist') && (await p.evaluate(() => scrollY)) === 0 && !p.errors.length, p.errors.join(' ')); await p.goBack(); await p.waitForSelector('.hero [data-ready]'); ok('3D returns after going back', !p.errors.length, p.errors.join(' ')); },
];
extra.push(async () => {
  const p = await open(browser, root + '/'); await p.locator('.show').scrollIntoViewIfNeeded(); await p.waitForSelector('.show [data-ready]');
  const items = p.locator('.show .steps button'), n = await items.count();
  for (let i = 0; i < n; i++) { await items.nth(i).click(); await p.waitForTimeout(1500); await p.locator('.show').screenshot({ path: `${out}/a-${i}.jpg`, type: 'jpeg', quality: 80 }); }
  ok('every tooth layer opens', n === 4 && (await items.nth(3).getAttribute('aria-expanded')) === 'true' && !p.errors.length, p.errors.join(' '));
  const fps = await p.evaluate(() => new Promise((r) => { let k = 0; const t = performance.now(); const f = () => (performance.now() - t > 1500 ? r(Math.round(k / 1.5)) : (k++, requestAnimationFrame(f))); f(); }));
  console.log('     frames per second with everything else running:', fps);
});
extra.push(async () => {
  const p = await open(browser, root + '/', phone); await p.locator('.menu summary').click();
  ok('phone menu opens', await p.locator('.sheet nav a').first().isVisible()); await shot(p, 'x-menu');
  await p.locator('.sheet nav a').nth(3).click(); await p.waitForURL('**/visit/'); ok('phone menu closes after a tap', !(await p.locator('.sheet').isVisible()));
});
extra.push(async () => {
  const p = await open(browser, root + '/', phone), got = []; p.on('request', (q) => got.push(q.url())); await p.reload(); await p.waitForTimeout(2000);
  ok('phone hero: no idle tooth, not downloaded', !(await p.locator('.hero .stage').isVisible()) && !got.some((u) => /posters\/tooth\.webp|models\//.test(u)), got.filter((u) => /tooth\.webp|models\//.test(u)).join(' '));
});
// Every step of every guide opens its own text and only that, on a phone.
for (const slug of ['root-canal', 'dental-implants', 'tooth-extraction', 'dental-fillings', 'dental-crowns', 'teeth-cleaning', 'clear-aligners']) extra.push(async () => {
  const p = await open(browser, `${root}/${slug}/`, phone), shows = p.locator('.show'), n = await shows.count(); let good = n > 0, steps = 0;
  for (let k = 0; k < n; k++) {
    const show = shows.nth(k), items = show.locator('.steps li'); await show.scrollIntoViewIfNeeded(); await show.locator('[data-ready]').waitFor({ timeout: 25000 });
    for (let i = 0; i < await items.count(); i++, steps++) { await items.nth(i).locator('button').click(); await p.waitForTimeout(450); good &&= (await show.locator('.step-text:visible').count()) === 1 && (await items.nth(i).locator('.step-text').isVisible()); }
  }
  ok(`steps on ${slug}`, good && steps >= 4 && !p.errors.length, `${steps} steps ${p.errors.join(' ')}`); await p.close();
});
const queue = [...(part === 'pages' ? [] : extra), ...(part === 'features' ? [] : perPage)];
await Promise.all(Array.from({ length: part ? 2 : 4 }, async () => { for (let j; (j = queue.shift()); ) {
  const opened = [];
  await job.run(opened, j).catch((e) => ok(e.message.split('\n')[0], false));
  await Promise.all(opened.map((c) => c.close()));
} }));
ok('internal links', [...links].every((l) => paths.includes(l)), [...links].filter((l) => !paths.includes(l)).join(' '));
await Promise.all([browser.close(), plain.close()]);
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
