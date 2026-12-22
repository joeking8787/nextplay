// Generates the PWA icons in public/icons/ by cropping the parents' artwork,
// design/app-icon/source.jpg (2000 x 2000), in on the boy in the light. Run with
//   node scripts/make-icons.ts
// and commit the PNGs. Uses the Playwright Chromium already in devDependencies.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = fileURLToPath(new URL('..', import.meta.url));
const SOURCE_SIZE = 2000;
const source = readFileSync(`${root}design/app-icon/source.jpg`).toString('base64');

interface Crop {
  x: number;
  y: number;
  size: number;
}

// Source pixels. The boy stands at about x 922-1105, y 1440-1840.
const CLOSE: Crop = { x: 720, y: 1350, size: 580 };
// Wider, so the whole boy stays inside Android's 80% safe circle.
const SAFE: Crop = { x: 640, y: 1258, size: 740 };

interface Icon {
  file: string;
  size: number;
  crop: Crop;
  // Rounded corners with transparency. The others are full-bleed squares,
  // because iOS and Android apply their own mask.
  rounded: boolean;
}

const icons: Icon[] = [
  { file: 'icon-192.png', size: 192, crop: CLOSE, rounded: true },
  { file: 'icon-512.png', size: 512, crop: CLOSE, rounded: true },
  { file: 'maskable-512.png', size: 512, crop: SAFE, rounded: false },
  { file: 'apple-touch-icon.png', size: 180, crop: CLOSE, rounded: false },
];

function html({ size, crop, rounded }: Icon) {
  const scale = size / crop.size;
  return `<!doctype html><html><head><style>
    html, body { margin: 0; background: transparent; }
    .icon { position: relative; overflow: hidden; width: ${size}px; height: ${size}px;
      border-radius: ${rounded ? size * 0.22 : 0}px; }
    img { position: absolute; width: ${SOURCE_SIZE * scale}px;
      left: ${-crop.x * scale}px; top: ${-crop.y * scale}px; }
  </style></head><body><div class="icon">
    <img src="data:image/jpeg;base64,${source}"></div></body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const icon of icons) {
  await page.setViewportSize({ width: icon.size, height: icon.size });
  await page.setContent(html(icon));
  await page.locator('img').evaluate((img: HTMLImageElement) => img.decode());
  await page.locator('.icon').screenshot({
    path: `${root}public/icons/${icon.file}`,
    omitBackground: icon.rounded,
  });
  console.log(`wrote public/icons/${icon.file}`);
}
await browser.close();
