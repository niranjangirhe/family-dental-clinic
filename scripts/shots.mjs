// Screenshots for checking the design, one per screenful: node scripts/shots.mjs <outDir> [baseUrl] [path ...]
import { chromium } from 'playwright-core';
const [out, base = 'http://localhost:4321', ...paths] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--use-angle=metal'] });
const run = async (path, name, viewport, mobile) => {
  const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile });
  page.on('pageerror', (e) => console.log(name, 'ERROR', e.message));
  page.on('console', (m) => m.type() === 'error' && console.log(name, m.text().slice(0, 300)));
  await page.goto(base + path); await page.waitForTimeout(2500);
  const slug = path.replaceAll('/', '') || 'home', step = viewport.height - (mobile ? 140 : 80);
  for (let i = 0, y = 0; ; i++, y += step) {
    await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(1300);
    await page.screenshot({ path: `${out}/${name}-${slug}-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 72 });
    if (await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2)) break;
  }
  console.log(name, path, 'overflow', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  await page.close();
};
for (const path of paths.length ? paths : ['/']) await Promise.all([run(path, 'desk', { width: 1440, height: 860 }, false), run(path, 'phone', { width: 390, height: 844 }, true)]);
await browser.close();
