// Shorts z našeho YouTube kanálu, jak je při sestavení stáhl scripts/youtube-shorts.mjs.
// Soubor nemusí existovat (čerstvý klon, kanál bez videí) — pak prázdný seznam.
import { readFileSync } from 'node:fs';

export function nactiShorts() {
  try {
    const data = JSON.parse(readFileSync(new URL('../data/shorts.json', import.meta.url), 'utf8'));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
