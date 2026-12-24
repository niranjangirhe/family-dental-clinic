// Saves a still of every 3D scene to public/posters, plus the social sharing image.
// Needs Chrome and the dev server on port 4321. Run: npm run posters
// For some of them only: node scripts/render-posters.mjs http://localhost:4321 rootcanal filling
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const base = process.argv[2] ?? 'http://localhost:4321';
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal'] });
// Where each picture is shown, and which step to pick there first.
const jobs = {
  tooth: ['/'], 'tooth-open': ['/', 2], family: ['/family-dentistry/'], months: ['/dental-checkups/'], kids: ['/kids-dentist/'], lost: ['/nowhere/'],
  rootcanal: ['/root-canal/', 3], 'implant-steps': ['/dental-implants/', 3], implant: ['/dental-implants/', 0], extraction: ['/tooth-extraction/', 2], wisdom: ['/tooth-extraction/', 2],
  filling: ['/dental-fillings/', 0], crowning: ['/dental-crowns/', 3], cleaning: ['/teeth-cleaning/', 1], aligner: ['/clear-aligners/', 2],
};
const only = process.argv.slice(3);
const queue = Object.entries(jobs).filter(([name]) => !only.length || only.includes(name));
await Promise.all([1, 2].map(async () => { for (let job; (job = queue.shift()); ) {
  const [name, [path, step]] = job;
  const page = await browser.newPage({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: 1.75 });
  await page.goto(base + path);
  await page.locator(`[data-stage="${name}"]`).first().scrollIntoViewIfNeeded();
  await page.waitForSelector(`[data-stage="${name}"][data-ready]`, { timeout: 25000 });
  if (step !== undefined) await page.locator('.show', { has: page.locator(`[data-stage="${name}"]`) }).locator('.steps button').nth(step).click();
  await page.waitForTimeout(2600);
  const url = await page.$eval(`[data-stage="${name}"] canvas`, (c) => c.toDataURL('image/webp', 0.84));
  writeFileSync(`public/posters/${name}.webp`, Buffer.from(url.split(',')[1], 'base64'));
  if (name === 'tooth') {
    await page.setViewportSize({ width: 1200, height: 630 });
    await page.addStyleTag({ content: '.links, .top-call, .top .button, .hero .actions, .chip { display: none !important } .hero { padding-top: 3rem !important }' });
    await page.waitForTimeout(900);
    await page.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 84, scale: 'css' });
  }
  await page.close();
} }));
await browser.close();
