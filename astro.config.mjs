import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';

const site = JSON.parse(readFileSync(new URL('./src/data/site.json', import.meta.url), 'utf8'));

// A URL final do site vem do site.json (campo "url"). Sem barra no fim.
// BASE e OUT (opcionais) servem para gerar prévias em subpastas: BASE=/nome/ OUT=dist-previas/nome
export default defineConfig({
  site: site.url,
  base: process.env.BASE || '/',
  outDir: process.env.OUT || './dist',
  compressHTML: true,
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
