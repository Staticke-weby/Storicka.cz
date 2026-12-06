#!/usr/bin/env node
/**
 * Načte nejnovější shorts z našeho YouTube kanálu a připraví je pro web:
 *   - seznam → src/data/shorts.json
 *   - náhledy (svislé, 360×640 WebP) → public/shorts/<id>.webp
 * Náhledy jsou na našem webu, takže při otevření stránky se nic nenačítá z YouTube;
 * přehrávač YouTube se spustí až po kliknutí na video.
 *
 * Zdroj: veřejný RSS kanál YouTube pro seznam shorts kanálu (playlist „UUSH" + ID kanálu bez „UC").
 * Bez API klíče. Tenhle seznam YouTube oficiálně nedokumentuje — kdyby přestal fungovat,
 * náhradou je YouTube Data API (playlistItems.list), viz CLAUDE.md.
 *
 * Nikdy neshodí build: když kanál není nastavený nebo YouTube neodpoví, ponechá poslední
 * stažená data (nebo prázdný seznam) a web použije ilustrační klipy.
 *
 *   node scripts/youtube-shorts.mjs            # kanál ze src/lib/site.mjs
 *   YT_KANAL=UCxxxx node scripts/youtube-shorts.mjs   # jiný kanál (zkouška)
 */
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { YOUTUBE, PROFILY } from '../src/lib/site.mjs';

const koren = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOUBOR = join(koren, 'src/data/shorts.json');
const NAHLEDY = join(koren, 'public/shorts');
const HLAVICKY = { 'User-Agent': 'Mozilla/5.0 (web build; storicka.cz)', 'Accept-Language': 'cs,en;q=0.8' };

const log = (...a) => console.log('[shorts]', ...a);

function zapisSeznam(seznam) {
  mkdirSync(dirname(SOUBOR), { recursive: true });
  writeFileSync(SOUBOR, JSON.stringify(seznam, null, 2) + '\n');
}

function ponechatStare(duvod) {
  log(duvod);
  if (!existsSync(SOUBOR)) zapisSeznam([]);
  else log('ponechávám poslední stažený seznam:', JSON.parse(readFileSync(SOUBOR, 'utf8')).length, 'videí');
  process.exit(0);
}

async function zjistitKanal() {
  if (process.env.YT_KANAL) return process.env.YT_KANAL;
  if (YOUTUBE.kanalId) return YOUTUBE.kanalId;
  const url = PROFILY.find((p) => p.id === 'youtube')?.url;
  if (!url) return null;
  // Z adresy typu youtube.com/@nazev zkusíme vyčíst ID kanálu ze stránky.
  try {
    const html = await (await fetch(url, { headers: HLAVICKY })).text();
    const m = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/) ?? html.match(/"channelId":"(UC[\w-]{22})"/);
    if (m) log('ID kanálu zjištěno z adresy:', m[1], '— doporučuji ho zapsat do YOUTUBE.kanalId');
    return m?.[1] ?? null;
  } catch {
    return null;
  }
}

const dekodovat = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

async function stahnoutNahled(id) {
  const cil = join(NAHLEDY, `${id}.webp`);
  if (existsSync(cil)) return true;
  // oardefault = svislý náhled shorts; hqdefault má černé pruhy, ořízneme ho na střed.
  for (const varianta of ['oardefault', 'oar2', 'hqdefault']) {
    try {
      const r = await fetch(`https://i.ytimg.com/vi/${id}/${varianta}.jpg`, { headers: HLAVICKY });
      if (!r.ok) continue;
      const data = Buffer.from(await r.arrayBuffer());
      await sharp(data).resize(360, 640, { fit: 'cover', position: 'centre' }).webp({ quality: 72 }).toFile(cil);
      return true;
    } catch {
      /* zkusit další variantu */
    }
  }
  return false;
}

const kanal = await zjistitKanal();
if (!kanal) ponechatStare('YouTube kanál není nastavený (YOUTUBE.kanalId v src/lib/site.mjs) — přeskakuji.');
if (!/^UC[\w-]{22}$/.test(kanal)) ponechatStare(`„${kanal}" nevypadá jako ID kanálu (UC + 22 znaků) — přeskakuji.`);

let xml;
try {
  const r = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=UUSH${kanal.slice(2)}`, { headers: HLAVICKY });
  if (!r.ok) ponechatStare(`YouTube odpověděl ${r.status} (kanál zatím nemá shorts?)`);
  xml = await r.text();
} catch (e) {
  ponechatStare('YouTube se nepodařilo načíst: ' + e.message);
}

const videa = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
  .map(([, e]) => ({
    id: e.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1],
    nazev: dekodovat(e.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '').trim(),
    publikovano: e.match(/<published>([^<]+)<\/published>/)?.[1] ?? '',
  }))
  .filter((v) => v.id)
  .slice(0, YOUTUBE.pocet);

mkdirSync(NAHLEDY, { recursive: true });
const seznam = [];
for (const v of videa) {
  if (await stahnoutNahled(v.id)) {
    seznam.push({ ...v, url: `https://www.youtube.com/shorts/${v.id}`, nahled: `/shorts/${v.id}.webp` });
  } else {
    log('bez náhledu, vynechávám:', v.id);
  }
}

// Uklidit náhledy videí, která už v seznamu nejsou.
const platne = new Set(seznam.map((v) => `${v.id}.webp`));
for (const f of readdirSync(NAHLEDY)) if (f.endsWith('.webp') && !platne.has(f)) rmSync(join(NAHLEDY, f));

zapisSeznam(seznam);
log(`hotovo: ${seznam.length} shorts z kanálu ${kanal}`);
