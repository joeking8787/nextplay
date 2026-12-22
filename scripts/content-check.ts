// npm run content:check: validates content/*.json. Exits 1 on any error.
import { readdirSync, readFileSync } from 'node:fs';

import { checkContent } from '../src/content/check.ts';

const read = (name: string): unknown =>
  JSON.parse(readFileSync(new URL(`../content/${name}.json`, import.meta.url), 'utf8'));

const { errors, warnings } = checkContent(
  {
    config: read('config'),
    phase1: read('phase1'),
    phase2: read('phase2'),
    moments: read('moments'),
    stones: read('stones'),
  },
  readdirSync(new URL('../public/scenes', import.meta.url)),
);

for (const w of warnings) console.warn(`warn  ${w}`);
for (const e of errors) console.error(`error ${e}`);
console.log(`content:check: ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
