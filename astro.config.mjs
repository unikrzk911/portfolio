// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages project site: https://unikrzk911.github.io/portfolio/
// When moving to a custom domain, set SITE_URL to the domain and BASE_PATH to "/"
// (or just edit the defaults below) and add public/CNAME.
const site = process.env.SITE_URL || 'https://unikrzk911.github.io';
const base = process.env.BASE_PATH || '/portfolio';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
