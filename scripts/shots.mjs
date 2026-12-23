// Screenshots for checking the design: node scripts/shots.mjs <outDir> [baseUrl]
import { chromium } from 'playwright-core';
const [out, base = 'http://localhost:4321'] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal'] });
const run = async (name, viewport, mobile, part) => {
  const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile });
  page.on('pageerror', (e) => console.log(name, 'ERROR', e.message));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(name, m.text().slice(0, 300)));
  await page.goto(base); await page.waitForSelector('.pin [data-ready]', { timeout: 20000 });
  const h = viewport.height, story = await page.$eval('.story', (e) => e.offsetHeight - innerHeight);
  const stops = [0, 1, 2, 3, 4, 5].map((i) => [`story${i}`, (story * i) / 5]);
  for (const s of ['family', 'rhythm', 'kids', 'care', 'reviews', 'doctor', 'come']) stops.push([s, await page.$eval(`.${s}`, (e, h) => e.getBoundingClientRect().top + scrollY + Math.max(-64, (e.offsetHeight - h) / 2), h)]);
  for (const [s, y] of stops.slice(...part)) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(1500); await page.screenshot({ path: `${out}/${name}-${s}.jpg`, type: 'jpeg', quality: 70 }); }
  console.log(name, 'overflow', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
};
await Promise.all([...[[0, 6], [6, 13]].flatMap((part) => [run('desk', { width: 1440, height: 860 }, false, part), run('phone', { width: 390, height: 844 }, true, part)])]);
await browser.close();
