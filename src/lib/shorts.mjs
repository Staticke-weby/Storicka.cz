// Shorts z našeho YouTube kanálu, jak je při sestavení stáhl scripts/youtube-shorts.mjs.
// Soubor nemusí existovat (čerstvý klon, kanál bez videí) — pak prázdný seznam.
// Pozor: nečíst přes readFileSync s cestou podle import.meta.url — po sestavení leží kód jinde
// a soubor by se nenašel (web by tiše vyšel bez videí). import.meta.glob ho zabalí do buildu.
const soubory = import.meta.glob('../data/shorts.json', { eager: true, import: 'default' });

export function nactiShorts() {
  const data = Object.values(soubory)[0];
  return Array.isArray(data) ? data : [];
}
