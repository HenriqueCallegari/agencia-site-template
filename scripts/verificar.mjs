// Uso: npm run build && npm run verificar
// Checagem automática do que foi gerado em dist/. Sai com código 1 se algo crítico falhar.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(raiz, 'dist');
const site = JSON.parse(readFileSync(resolve(raiz, 'src/data/site.json'), 'utf8'));

if (!existsSync(dist)) {
  console.error('Pasta dist/ não existe. Rode "npm run build" antes.');
  process.exit(1);
}

const erros = [];
const avisos = [];
const ok = [];

function listarHtml(pasta) {
  const out = [];
  for (const nome of readdirSync(pasta)) {
    const p = join(pasta, nome);
    if (statSync(p).isDirectory()) out.push(...listarHtml(p));
    else if (nome.endsWith('.html')) out.push(p);
  }
  return out;
}

const paginas = listarHtml(dist);
const rel = (p) => p.replace(dist, '') || '/';

// --- Dados que precisam ser trocados antes de publicar ---
const placeholders = [/exemplo/i, /\.example/i, /lorem/i, /\bTODO\b/, /\bXXX\b/];
const numeroFalso = /^55159000000\d\d$/.test((site.negocio.whatsapp || '').replace(/\D/g, ''));
if (numeroFalso) avisos.push('WhatsApp ainda é o número fictício (5515900000xx). Troque em src/data/site.json.');

// --- Por página ---
const alvosInternos = new Set();
for (const arq of paginas) {
  const html = readFileSync(arq, 'utf8');
  const nome = rel(arq);
  if (nome === '/404.html') continue;

  const titulo = /<title>([^<]*)<\/title>/.exec(html)?.[1]?.trim();
  if (!titulo) erros.push(`${nome}: sem <title>.`);
  else if (titulo.length > 70) avisos.push(`${nome}: título com ${titulo.length} caracteres (ideal até 60-70).`);

  const desc = /<meta name="description" content="([^"]*)"/.exec(html)?.[1]?.trim();
  if (!desc) erros.push(`${nome}: sem meta description.`);
  else if (desc.length > 170) avisos.push(`${nome}: meta description com ${desc.length} caracteres (ideal até 160).`);

  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) erros.push(`${nome}: tem ${h1} <h1> (precisa ser exatamente 1).`);

  for (const img of html.match(/<img\b[^>]*>/g) || []) {
    if (!/\balt="/.test(img)) erros.push(`${nome}: <img> sem alt: ${img.slice(0, 80)}`);
    if (!/\bwidth="/.test(img) || !/\bheight="/.test(img)) avisos.push(`${nome}: <img> sem width/height (causa salto de layout).`);
  }

  if (!/https:\/\/wa\.me\/\d{12,13}/.test(html)) erros.push(`${nome}: link do WhatsApp ausente ou com número inválido.`);
  if (!/rel="canonical"/.test(html)) erros.push(`${nome}: sem link canonical.`);
  if (!/lang="pt-BR"/.test(html)) avisos.push(`${nome}: <html> sem lang="pt-BR".`);

  const visivel = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
  if (/lorem ipsum/i.test(visivel)) erros.push(`${nome}: texto "lorem ipsum" encontrado.`);

  for (const m of html.matchAll(/href="(\/[^"#?]*)(?:[#?][^"]*)?"/g)) alvosInternos.add(m[1]);
}

// --- Links internos existem ---
for (const alvo of alvosInternos) {
  if (alvo === '/') continue;
  const candidatos = [join(dist, alvo), join(dist, alvo, 'index.html'), join(dist, alvo + '.html')];
  if (!candidatos.some((c) => existsSync(c) && statSync(c).isFile())) erros.push(`Link interno quebrado: ${alvo}`);
}

// --- Arquivos de SEO ---
for (const f of ['robots.txt', 'sitemap.xml', 'favicon.svg', '404.html']) {
  if (!existsSync(join(dist, f))) erros.push(`dist/${f} não foi gerado.`);
}
if (existsSync(join(dist, 'sitemap.xml'))) {
  const urls = (readFileSync(join(dist, 'sitemap.xml'), 'utf8').match(/<loc>/g) || []).length;
  const esperadas = paginas.filter((p) => !p.endsWith('404.html')).length;
  if (urls !== esperadas) erros.push(`sitemap.xml tem ${urls} URLs, mas há ${esperadas} páginas.`);
}

// --- Domínio ---
if (/example/i.test(site.url)) avisos.push(`"url" em site.json ainda é "${site.url}". Troque pelo domínio real antes de publicar (afeta canonical e sitemap).`);

// --- Formulário só com ação definida ---
const temForm = paginas.some((p) => /<form\b/.test(readFileSync(p, 'utf8')));
if (temForm && !site.formulario.acao) erros.push('Há <form> mas formulario.acao está vazio.');
if (!temForm && site.formulario.acao) avisos.push('formulario.acao preenchido, mas o plano/página não renderiza formulário.');

// --- Contraste dos temas (WCAG AA: 4,5:1 para texto) ---
const css = readFileSync(resolve(raiz, 'src/styles/global.css'), 'utf8');
function lum(hex) {
  const n = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.length === 3 ? n[i / 2] + n[i / 2] : n.slice(i, i + 2), 16) / 255);
  const f = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contraste(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
const blocos = [...css.matchAll(/(:root|\[data-tema=['"](\w+)['"]\])\s*\{([^}]*)\}/g)];
const base = {};
for (const [, , nome, corpo] of blocos) {
  const vars = Object.fromEntries([...corpo.matchAll(/--([\w-]+)\s*:\s*(#[0-9a-fA-F]{3,6})/g)].map((m) => [m[1], m[2]]));
  const chave = nome || 'base';
  if (chave === 'base') Object.assign(base, vars);
  else {
    const v = { ...base, ...vars };
    const pares = [
      ['fg', 'bg'],
      ['muted', 'bg'],
      ['muted', 'accent'],
      ['fg', 'accent'],
      ['brand-fg', 'brand'],
      ['brand', 'bg'],
      ['brand', 'accent'],
      ['brand-fg', 'verde-whats'],
      ['hero-fg', 'hero-bg'],
      ['hero-muted', 'hero-bg'],
      ['tinta-fg', 'tinta'],
      ['tinta-muted', 'tinta'],
      ['destaque-escuro', 'tinta'],
      ['destaque', 'bg'],
      ['destaque', 'accent'],
    ];
    for (const [fg, bg] of pares) {
      if (v[fg] && v[bg]) {
        const c = contraste(v[fg], v[bg]);
        if (c < 4.5) erros.push(`Tema "${chave}": contraste ${fg}/${bg} = ${c.toFixed(2)}:1 (mínimo 4,5:1).`);
      }
    }
  }
}
ok.push(`${paginas.length} páginas HTML verificadas.`);

console.log('\n=== Verificação do site ===');
for (const m of ok) console.log('  ok     ', m);
for (const m of avisos) console.log('  AVISO  ', m);
for (const m of erros) console.log('  ERRO   ', m);
console.log(`\n${erros.length} erro(s), ${avisos.length} aviso(s).`);
if (erros.length) process.exit(1);
