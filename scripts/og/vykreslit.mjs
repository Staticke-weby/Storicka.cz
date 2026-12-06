#!/usr/bin/env node
/**
 * Vyfotí předlohu /og/ (src/pages/og.astro) do public/og-image.png (1200×630) přes Edge/Chrome bez okna.
 * Nejdřív sestavte web a spusťte náhled: npm run build && npx astro preview --port 4322
 * (dev server vkládá styly skriptem, snímek z něj vychází špatně). Jinou předlohu, rozměr a cíl lze předat:
 *   node scripts/og/vykreslit.mjs [adresa] [šířka] [výška] [cílový soubor]
 * Grafika YouTube kanálu (předlohy src/pages/yt/):
 *   node scripts/og/vykreslit.mjs http://localhost:4322/yt/banner/ 2560 1440 grafika/youtube/banner.png
 *   node scripts/og/vykreslit.mjs http://localhost:4322/yt/ikona/ 800 800 grafika/youtube/ikona.png
 */
import { execFileSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const tady = dirname(fileURLToPath(import.meta.url));
const [, , adresaArg, sirka = '1200', vyska = '630', cilArg] = process.argv;
const cil = cilArg ? resolve(cilArg) : resolve(tady, '../../public/og-image.png');
const profil = join(tmpdir(), 'og-storicka-' + Date.now());
const adresa = adresaArg ?? 'http://localhost:4322/og/';
const prohlizec = [
  process.env.PROHLIZEC,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean).find((p) => existsSync(p));
if (!prohlizec) throw new Error('Nenašel jsem Edge ani Chrome — nastavte PROHLIZEC.');

execFileSync(prohlizec, [
  '--headless=new', `--user-data-dir=${profil}`, '--disable-gpu', '--hide-scrollbars',
  `--window-size=${sirka},${vyska}`, '--virtual-time-budget=4000',
  `--screenshot=${cil}`, adresa,
], { stdio: 'inherit' });
rmSync(profil, { recursive: true, force: true });
console.log('Hotovo:', cil);
