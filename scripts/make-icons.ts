// Generates the placeholder PWA icons in public/icons/: a sky-blue rounded
// square with "NP" in Barlow Condensed 700. Run once with
//   node scripts/make-icons.ts
// and commit the PNGs. Uses the Playwright Chromium already in devDependencies.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = fileURLToPath(new URL('..', import.meta.url));
const font = readFileSync(
  `${root}node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2`,
).toString('base64');

// Tokens from docs/DESIGN.md: --primary #0369A1 (white text passes 4.5:1).
const BG = '#0369A1';
const PAGE = '#F0F8FF';

interface Icon {
  file: string;
  size: number;
  // maskable: full-bleed square, letters inside the 80% safe zone.
  // apple: full-bleed square; iOS applies its own rounded mask.
  kind: 'rounded' | 'maskable' | 'apple';
}

const icons: Icon[] = [
  { file: 'icon-192.png', size: 192, kind: 'rounded' },
  { file: 'icon-512.png', size: 512, kind: 'rounded' },
  { file: 'maskable-512.png', size: 512, kind: 'maskable' },
  { file: 'apple-touch-icon.png', size: 180, kind: 'apple' },
];

function html({ size, kind }: Icon) {
  const radius = kind === 'rounded' ? size * 0.22 : 0;
  const fontSize = size * (kind === 'maskable' ? 0.42 : 0.52);
  return `<!doctype html><html><head><style>
    @font-face { font-family: 'Barlow Condensed'; font-weight: 700;
      src: url(data:font/woff2;base64,${font}) format('woff2'); }
    html, body { margin: 0; background: transparent; }
    .icon { width: ${size}px; height: ${size}px; border-radius: ${radius}px;
      background: ${BG}; color: ${PAGE}; display: flex; align-items: center;
      justify-content: center; font: 700 ${fontSize}px/1 'Barlow Condensed';
      letter-spacing: 0.01em; }
  </style></head><body><div class="icon">NP</div></body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const icon of icons) {
  await page.setViewportSize({ width: icon.size, height: icon.size });
  await page.setContent(html(icon));
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.icon').screenshot({
    path: `${root}public/icons/${icon.file}`,
    omitBackground: icon.kind === 'rounded',
  });
  console.log(`wrote public/icons/${icon.file}`);
}
await browser.close();
