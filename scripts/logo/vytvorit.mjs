#!/usr/bin/env node
/**
 * Sada loga Storíčka.cz do grafika/logo/ (SVG v křivkách + PNG s průhledným pozadím) a public/favicon.svg.
 * Písmo Bricolage Grotesque (úzký řez 75, tučnost jako na webu) se převede na křivky, takže SVG
 * nepotřebuje nainstalované písmo. Spuštění: npm run logo
 */
import * as fontkit from 'fontkit';
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const koren = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const cil = resolve(koren, 'grafika/logo');
mkdirSync(cil, { recursive: true });

// Barvy z @theme v src/styles/global.css
const BARVY = {
  ink: '#f4f1ea', muted: '#8f8a82', rec: '#ff3b2f', black: '#09090a',
  tmavyText: '#09090a', tmavyMuted: '#6f6a63',
};

const pisma = ['latin', 'latin-ext'].map((s) =>
  fontkit.openSync(resolve(koren, `node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-${s}-standard-normal.woff2`)),
);
const rez = (tucnost) => pisma.map((p) => p.getVariation({ opsz: 96, wght: tucnost, wdth: 75 }));

/** Text → SVG cesty. Vrací { svg, sirka, vrch, spodek } v jednotkách písma (1000 = velikost písma). */
function sazba(text, tucnost, barva, x0 = 0, prolozeni = 0) {
  const r = rez(tucnost);
  let x = x0, vrch = 0, spodek = 0, svg = '';
  for (const znak of text) {
    const p = r.find((f) => f.hasGlyphForCodePoint(znak.codePointAt(0)));
    if (!p) throw new Error(`Písmo nemá znak ${znak}`);
    const g = p.glyphForCodePoint(znak.codePointAt(0));
    const d = g.path.toSVG();
    if (d) svg += `<path transform="translate(${x.toFixed(1)} 0) scale(1 -1)" d="${d}" fill="${barva}"/>`;
    vrch = Math.max(vrch, g.bbox.maxY); spodek = Math.min(spodek, g.bbox.minY);
    x += g.advanceWidth + prolozeni;
  }
  return { svg, konec: x - prolozeni, vrch, spodek };
}

const vyskaVersalek = rez(780)[0].capHeight;

/** Vodorovné logo: ● STORÍČKA.CZ (jako v hlavičce webu: tečka 0,5 em, mezera ~0,39 em). */
function logo({ text, cz }) {
  const tecka = 500, mezera = 390, okraj = 60;
  const hlavni = sazba('STORÍČKA', 780, text, tecka + mezera, 10);
  const konec = sazba('.CZ', 780, cz, hlavni.konec + 10, 10);
  const vrch = Math.max(hlavni.vrch, konec.vrch), spodek = Math.min(hlavni.spodek, konec.spodek);
  const cy = -vyskaVersalek / 2; // střed verzálek (osa y míří dolů, účaří = 0)
  const vb = [-okraj, -vrch - okraj, konec.konec + 2 * okraj, vrch - spodek + 2 * okraj];
  return {
    vb,
    svg: `<circle cx="${tecka / 2}" cy="${cy}" r="${tecka / 2}" fill="${BARVY.rec}"/>${hlavni.svg}${konec.svg}`,
  };
}

/** Ikona „S.“ jako profilovka YouTube: tečka 0,2 em na účaří, mezera 0,042 em. */
function ikona({ text, pozadi }) {
  const s = sazba('S', 800, text);
  const tecka = 200, mezera = 42;
  const sirka = s.konec + mezera + tecka;
  const vyska = s.vrch - s.spodek;
  const strana = Math.max(sirka, vyska) * 1.55;
  const dx = (strana - sirka) / 2, dy = (strana - vyska) / 2 + s.vrch;
  const zaklad = pozadi ? `<rect width="${strana}" height="${strana}" rx="${(strana * 0.22).toFixed(0)}" fill="${pozadi}"/>` : '';
  return {
    vb: [0, 0, strana, strana],
    svg: `${zaklad}<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)})">${s.svg}<circle cx="${s.konec + mezera + tecka / 2}" cy="${-tecka / 2 - 2}" r="${tecka / 2}" fill="${BARVY.rec}"/></g>`,
  };
}

const zabal = ({ vb, svg }, titulek) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map((n) => n.toFixed(1)).join(' ')}" role="img" aria-label="${titulek}">${svg}</svg>\n`;

const sada = [
  ['storicka-logo-svetle', zabal(logo({ text: BARVY.ink, cz: BARVY.muted }), 'Storíčka.cz'), 2400],
  ['storicka-logo-tmave', zabal(logo({ text: BARVY.tmavyText, cz: BARVY.tmavyMuted }), 'Storíčka.cz'), 2400],
  ['storicka-ikona-svetla', zabal(ikona({ text: BARVY.ink }), 'Storíčka.cz'), 1024],
  ['storicka-ikona-tmava', zabal(ikona({ text: BARVY.tmavyText }), 'Storíčka.cz'), 1024],
  ['storicka-ikona-cerne-pozadi', zabal(ikona({ text: BARVY.ink, pozadi: BARVY.black }), 'Storíčka.cz'), 1024],
];

for (const [nazev, svg, sirka] of sada) {
  writeFileSync(resolve(cil, `${nazev}.svg`), svg);
  const vbSirka = Number(svg.match(/viewBox="[^ ]+ [^ ]+ ([^ ]+)/)[1]); // SVG má rozměr = viewBox v px při 72 dpi
  await sharp(Buffer.from(svg), { density: (72 * sirka) / vbSirka }).png().toFile(resolve(cil, `${nazev}.png`));
  console.log(`grafika/logo/${nazev}.svg + .png`);
}

// Ikona v záložce prohlížeče = ikona na černém pozadí.
writeFileSync(resolve(koren, 'public/favicon.svg'), sada[4][1]);
console.log('public/favicon.svg');
