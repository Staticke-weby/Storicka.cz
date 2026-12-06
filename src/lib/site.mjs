// Jediné místo s kontakty, údaji provozovatele, profily na sítích a cenami.
// Stránky čísla ani adresy nepíšou ručně — berou je odsud.

export const ZNACKA = {
  nazev: 'Storíčka.cz',
  motto: 'Příběhy prodávají',
  web: 'https://www.storicka.cz',
};

export const KONTAKT = {
  email: 'info@hellsolutions.cz',
  telefon: '+420 605 540 167',
  osoba: 'Petr Baloun',
};

export const PROVOZOVATEL = {
  nazev: 'Hell Solutions s.r.o.',
  web: 'https://www.hellsolutions.cz',
  ico: '28697278',
  dic: 'CZ28697278',
  sidlo: 'Budějovická 601, 140 00 Praha 4',
  korespondence: 'Tuřany 77, 273 79 Tuřany',
  rejstrik: 'Společnost je zapsaná v obchodním rejstříku vedeném Městským soudem v Praze, spisová značka C 185581.',
};

// Kde jsou ukázky naší tvorby. Zatím jen YouTube kanál (rozhodnutí 2026-12-06);
// další síť stačí přidat sem. Prázdná adresa = „kanál spouštíme" bez odkazu.
// TODO: doplnit adresu YouTube kanálu.
export const PROFILY = [
  { id: 'youtube', nazev: 'YouTube', url: '' },
];

// Shorts z YouTube kanálu se načítají samy při sestavení webu (scripts/youtube-shorts.mjs).
// Stačí vyplnit `kanalId` (začíná „UC…", najdete ho v YouTube Studiu → Nastavení → Kanál → Pokročilá nastavení).
// Když je prázdné, skript zkusí ID zjistit z adresy kanálu v PROFILY.
export const YOUTUBE = {
  kanalId: '',
  /** Kolik nejnovějších shorts se načte (úvod jich použije až 15, Ukázky 8). */
  pocet: 15,
  /** Od kolika shorts se stěna v úvodu postaví ze skutečných videí místo ilustrací. */
  minimumProUvod: 6,
};

// Ukázková videa na webu = odkazy na konkrétní příspěvky na našich profilech.
// Stačí vložit adresu videa (YouTube Shorts nebo youtu.be; umí i Instagram, TikTok, Facebook).
// Dokud tu nic není, sekce Ukázky ukáže jen odkaz na kanál. `nazev` = popisek pod videem.
// TODO: doplnit skutečná videa.
export const PRISPEVKY = [
  // { url: 'https://www.youtube.com/shorts/XXXXXXXXXXX', nazev: 'Pekárna — díl 1' },
];

/** Z adresy příspěvku udělá adresu přehrávače pro <iframe>; neznámá adresa → null. */
export function vlozeni(url) {
  let u;
  try { u = new URL(url); } catch { return null; }
  const h = u.hostname.replace(/^www\.|^m\./, '');
  const cesta = u.pathname.split('/').filter(Boolean);
  if (h === 'instagram.com' && ['p', 'reel', 'reels'].includes(cesta[0]) && cesta[1]) {
    return { sit: 'Instagram', src: `https://www.instagram.com/${cesta[0] === 'p' ? 'p' : 'reel'}/${cesta[1]}/embed/` };
  }
  if (h === 'tiktok.com' && cesta[1] === 'video' && cesta[2]) {
    return { sit: 'TikTok', src: `https://www.tiktok.com/player/v1/${cesta[2]}?autoplay=1&rel=0` };
  }
  if (h === 'youtube.com' && cesta[0] === 'shorts' && cesta[1]) {
    return { sit: 'YouTube', src: `https://www.youtube-nocookie.com/embed/${cesta[1]}?autoplay=1&rel=0` };
  }
  if (h === 'youtu.be' && cesta[0]) {
    return { sit: 'YouTube', src: `https://www.youtube-nocookie.com/embed/${cesta[0]}?autoplay=1&rel=0` };
  }
  if (h === 'facebook.com' || h === 'fb.watch') {
    return { sit: 'Facebook', src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&autoplay=true` };
  }
  return null;
}

// Ceny balíčků. Pozor: provozovatel je plátce DPH — `dph` určuje, jak se cena popíše.
export const CENY = {
  dph: 'bez DPH',
  delkaVidea: '30 s',
  balicky: [
    {
      id: 'ochutnavka',
      nazev: 'Ochutnávka',
      videi: 3,
      cena: 3000,
      popis: 'Vyzkoušejte, jak na vaše publikum fungují příběhy. Ideální první krok.',
      body: [
        '3 příběhová videa, průměrně 30 s',
        'Formát 9 : 16 pro Reels, TikTok i Stories',
        'Scénáře připravíme z vašich podkladů',
        'Jedno kolo připomínek ke každému videu',
      ],
    },
    {
      id: 'mesicni-serie',
      nazev: 'Měsíční série',
      videi: 10,
      cena: 5000,
      zvyraznit: true,
      popis: 'Navazující příběh na celý měsíc. Pravidelný obsah bez starostí.',
      body: [
        '10 navazujících videí, průměrně 30 s',
        'Dějový oblouk na celý měsíc, ne jednotlivé spoty',
        'Návrh pořadí a termínů zveřejnění',
        'Jedno kolo připomínek ke každému videu',
        'Přednostní termín pro další měsíc',
      ],
    },
  ],
};

export const cenaZaVideo = (b) => Math.round(b.cena / b.videi);
export const kc = (n) => new Intl.NumberFormat('cs-CZ').format(n).replace(/ /g, ' ') + ' Kč';
export const telOdkaz = () => 'tel:' + KONTAKT.telefon.replace(/\s/g, '');
export const mailtoOdkaz = (predmet = 'Poptávka videí – Storíčka.cz') =>
  `mailto:${KONTAKT.email}?subject=${encodeURIComponent(predmet)}`;
