// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Staging build: NOINDEX=1 npm run build → noindex na všech stránkách a robots Disallow.
const SITE = process.env.SITE_URL ?? 'https://www.storicka.cz';

export default defineConfig({
  site: SITE,
  // Lišta vývojářských nástrojů by se objevila i na vyfoceném obrázku pro sdílení (/og/).
  devToolbar: { enabled: false },
  trailingSlash: 'always',
  build: { format: 'directory' },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [sitemap({ filter: (stranka) => !stranka.endsWith('/og/') && !stranka.includes('/yt/') })],
});
