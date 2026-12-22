// node design/sunrise-scenes/render.js [outDir] [name...]: draws scenes.html and writes one WebP per scene.
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const [out = 'public/scenes', ...only] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch(
  process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {},
);
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e.message));
await page.goto(new URL('./scenes.html', import.meta.url).href);
for (const name of await page.evaluate(() => window.names)) {
  if (only.length && !only.includes(name)) continue;
  const url = await page.evaluate((n) => window.draw(n), name);
  const file = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(`${out}/${name}.webp`, file);
  console.log(name, Math.round(file.length / 1024), 'KB');
}
await browser.close();
