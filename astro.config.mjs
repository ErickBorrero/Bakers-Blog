// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  // The live address; Netlify provides URL automatically. Used for canonical
  // links, the sitemap, and Pinterest/Google data.
  site: process.env.SITE_URL || process.env.URL || 'https://nuraikas-daily-bread.netlify.app',
  integrations: [react()],
  // Plain static HTML: fast, free to host, great for Google and Pinterest.
  output: 'static',
  compressHTML: true,
});
