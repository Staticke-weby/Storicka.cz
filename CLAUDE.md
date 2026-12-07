# CLAUDE.md — Storíčka.cz

Web **www.storicka.cz** — „Storíčka.cz – Příběhy prodávají". Nabídka tvorby příběhových stories videí pro sociální sítě, vytvářených s pomocí AI z minima podkladů. Ukázková videa jsou na našich profilech na sítích; web má návštěvníka dovést k poptávce („líbí se vám, co tvoříme — uděláme to i vám"). Cíl: opakované navazující měsíční kampaně.

Provozovatel: **Hell Solutions s.r.o.** (https://www.hellsolutions.cz).

## Stack
Astro 7 (statický výstup) + Tailwind 4, stejně jako `../TwentyCRM.cz_v2`. Hosting GitHub Pages (`.github/workflows/deploy.yml`, doména v `public/CNAME`).

- `npm run dev` / `npm run build`
- Kontakty, údaje provozovatele, profily na sítích a **ceny balíčků** jsou jen v `src/lib/site.mjs` — nikdy je nepiš ručně do stránek.
- **Vzhled „kino“ (rozhodnutí uživatele 2026-12-04):** černé plátno, červená tečka REC, jantarové titulky, nadpisy Bricolage Grotesque úzkým řezem verzálkami, text Inter Tight (self-hosted přes @fontsource). Tokeny v `@theme` v `src/styles/global.css`. Předchozí světlý „papírový“ směr uživatel odmítl jako slabý pro nabídku videí. Vizuální změny směru nejdřív konzultovat.
- Ukázková videa = **odkazy na příspěvky** v `PRISPEVKY` v `site.mjs` (Instagram, TikTok, YouTube Shorts, Facebook). Přehrávač sítě se načte až po kliknutí (`Ukazka.astro`). Pod nimi pruh s odkazem na kanál z `PROFILY` — **zatím jen YouTube kanál** (rozhodnutí 2026-12-06), bez adresy = „Kanál právě spouštíme“. **V Ukázkách nikdy ilustrační klipy** — sekce slibuje naši skutečnou práci (rozhodnutí uživatele 2026-12-04).
- **Shorts z YouTube kanálu se načítají samy** (2026-12-06): `scripts/youtube-shorts.mjs` běží před `dev` i `build` (a ručně `npm run shorts`, zkouška jiného kanálu `YT_KANAL=UC… npm run shorts`). Kanál = `YOUTUBE.kanalId` v `site.mjs`, jinak se ID zkusí vyčíst z adresy v `PROFILY`. Zdroj je RSS `feeds/videos.xml?playlist_id=UUSH<ID bez UC>` (bez API klíče, YouTube ho nedokumentuje; kdyby přestal fungovat, náhradou je YouTube Data API `playlistItems.list`). Náhledy 360×640 WebP do `public/shorts/`, seznam do `src/data/shorts.json`; obojí je v .gitignore a skript nikdy neshodí build. Ruční `PRISPEVKY` mají v Ukázkách přednost. `src/lib/shorts.mjs` čte JSON přes `import.meta.glob` — `readFileSync` s `import.meta.url` po buildu nefunguje (web pak tiše vyjde bez videí); po změně ověřit `grep` v `dist/index.html`, ne jen v dev. Shorts se ukazují jen v Ukázkách (8 nejnovějších), ne v úvodu. GitHub Actions staví web denně v 5:00 UTC, aby nová shorts naskočila sama.
- **Úvod = hledáček kamery + stránka scénáře** (rozhodnutí uživatele 2026-12-06): žádné „telefony“/stěna klipů ani SVG animace v úvodu — uživatel je měl za zběsilé a rušivé. Rohové značky záběru, popisky (9 : 16, díl, take), REC s časovým kódem a vpravo statická filmová klapka (`klapka` v `index.astro`) se skutečnými údaji z ceníku (2026-12-07 nahradila ilustrační stránku scénáře — uživatel ji měl za písmenkovou a nic neříkající). Na mobilu je klapka skrytá (odsouvala obsah), místo ní jeden řádek `.fakta` pod tlačítky. Filmové zrno přes stránku je statické. Nic v úvodu nerozpohybovávat bez konzultace.
- Dlouhodobé kampaně nejsou samostatná sekce, ale pruh Týden 1–4 → Série 2 pod ceníkem (rozhodnutí 2026-12-04).
- Obrázek pro sdílení: předloha je stránka `/og/` (`src/pages/og.astro`, mimo sitemapu, noindex) ve stylu úvodu (hledáček + klapka); vyfotí ji `node scripts/og/vykreslit.mjs` z `astro preview` na portu 4322 do `public/og-image.png` (náhled musí už běžet, jinak zůstane starý soubor).
- **Klíčová slova (2026-12-07):** úvodní stránka cílí na „tvorba videí na sociální sítě pro firmy“ + Reels/TikTok/Shorts a ceník (titulek, popis, řádek `.h1-nad` nad heslem v H1, popisky sekcí, otázky). Uživatel nechce stránky podle oborů (je jich nekonečně) ani stránku Ukázky (videa jsou na YouTube kanálu).
- **Sitemapa** je jen jedna, `/sitemap.xml` (`src/pages/sitemap.xml.ts`, rozhodnutí uživatele 2026-12-07); stránky bere samo ze `src/pages`, vynechává 404, `/og/` a `/yt/`. Integrace `@astrojs/sitemap` (sitemap-index.xml) odstraněna.
- SEO: meta, OG (vč. rozměrů a alt), Twitter karta, canonical a JSON-LD (Organization s adresou/IČO/`sameAs` z `PROFILY`, Service s cenami bez DPH, FAQPage) jsou v `Base.astro` a `index.astro`. Ikony `favicon-48.png`, `apple-touch-icon.png` a `logo.png` (logo pro Google) jsou zmenšeniny `grafika/youtube/ikona.png`.
- **Grafika YouTube kanálu** (2026-12-06): předlohy `src/pages/yt/banner.astro` (2560×1440, vše podstatné v bezpečné zóně 1546×423) a `src/pages/yt/ikona.astro` (800×800, „S“ + červená tečka REC), mimo sitemapu. Vykreslí je `scripts/og/vykreslit.mjs` s adresou, rozměrem a cílem do `grafika/youtube/`; tamtéž `popis-kanalu.txt`.
- Animace mimo obrazovku se pozastavují (třída `.stop`, observer v `Base.astro`). Animované „klipy“ (Klip/Motiv) byly z webu odstraněny 2026-12-06 — v úvodu ani na obrázku pro sdílení nejsou žádné „telefony“.
- Poptávkový formulář (`src/components/Poptavka.astro`) neodesílá data na server ani do cizí služby (rozhodnutí uživatele 2026-12-04): složí e-mail, otevře ho v poštovním programu (mailto) a nabídne náhradu přes Gmail / Outlook.com v prohlížeči nebo zkopírování textu.

## Obsah
- Jazyk webu: čeština.
- **AI nezdůrazňovat (rozhodnutí uživatele 2026-12-06):** to, že videa děláme s AI, na webu neprodáváme — návštěvník by si řekl, že si to udělá sám. Prodáváme příběh, scénář a hotovou sérii. AI zůstává jen tam, kde je to nutné kvůli poctivosti (FAQ o označování obsahu z AI, zásady ochrany osobních údajů).
- Nevymýšlet reference, klienty, čísla ani recenze. Ilustrace story na webu jsou označené jako ilustrační.
- Ceny: 3 videa 3 000 Kč, 10 videí 5 000 Kč, průměrná délka videa 30 s.
