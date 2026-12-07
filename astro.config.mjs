// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Served on GitHub Pages at the custom domain https://uniquerajak.com.np.
// SITE_URL / BASE_PATH env vars override these defaults (e.g. BASE_PATH=/portfolio for a github.io project URL).
const site = process.env.SITE_URL || 'https://uniquerajak.com.np';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
