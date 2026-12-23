// Saves a still of every 3D scene to public/posters, plus the social sharing image.
// Needs Chrome and the dev server on port 4321. Run: npm run posters
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
const base = process.argv[2] ?? 'http://localhost:4321';
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal'] });
const jobs = { tooth: '/', 'tooth-open': '/root-canal/', family: '/family-dentistry/', months: '/dental-checkups/', kids: '/kids-dentist/', implant: '/dental-implants/', trio: '/', wardrobe: '/', dentist: '/dr-nitika/', wave: '/visit/', reader: '/faq/', lost: '/nowhere/' };
const queue = Object.entries(jobs);
await Promise.all([1, 2, 3, 4].map(async () => { for (let job; (job = queue.shift()); ) {
  const [name, path] = job;
  const page = await browser.newPage({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: 1.75 });
  await page.goto(base + path);
  await page.locator(`[data-stage="${name}"]`).first().scrollIntoViewIfNeeded();
  await page.waitForSelector(`[data-stage="${name}"][data-ready]`, { timeout: 25000 });
  await page.waitForTimeout(2600);
  const url = await page.$eval(`[data-stage="${name}"] canvas`, (c) => c.toDataURL('image/webp', 0.84));
  writeFileSync(`public/posters/${name}.webp`, Buffer.from(url.split(',')[1], 'base64'));
  if (name === 'tooth') {
    await page.setViewportSize({ width: 1200, height: 630 });
    await page.addStyleTag({ content: '.links, .top .button, .actions { display: none !important }' });
    await page.waitForTimeout(900);
    await page.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 84, scale: 'css' });
  }
  await page.close();
} }));
await browser.close();
