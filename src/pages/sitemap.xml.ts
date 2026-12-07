import type { APIRoute } from 'astro';

// Jediná sitemapa webu (/sitemap.xml). Stránky bere samo ze src/pages; vynechává 404
// a pomocné předlohy obrázků (/og/, /yt/), které mají noindex.
const stranky = Object.keys(import.meta.glob('./**/*.astro'))
  .map((soubor) => soubor.replace(/^\.\//, '').replace(/\.astro$/, '').replace(/(^|\/)index$/, ''))
  .filter((cesta) => cesta !== '404' && cesta !== 'og' && !cesta.startsWith('yt/'))
  .map((cesta) => (cesta ? `/${cesta}/` : '/'))
  .sort();

export const GET: APIRoute = ({ site }) => {
  const adresy = stranky.map((cesta) => `  <url><loc>${new URL(cesta, site).href}</loc></url>`).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${adresy}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
