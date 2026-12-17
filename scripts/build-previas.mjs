// Gera uma prévia por arquivo em previas/*.json, cada uma numa subpasta: dist-previas/<nome>/
// Uso: npm run previas  (no Render, é o comando de build do serviço agencia-previas)
import { readdirSync, copyFileSync, mkdirSync, writeFileSync, rmSync, existsSync, cpSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dados = resolve(raiz, 'src/data/site.json');
const backup = resolve(raiz, '.site.backup.json');
const saida = resolve(raiz, 'dist-previas');

rmSync(saida, { recursive: true, force: true });
mkdirSync(saida, { recursive: true });
copyFileSync(dados, backup);

const nomes = readdirSync(resolve(raiz, 'previas')).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));
try {
  for (const nome of nomes) {
    copyFileSync(resolve(raiz, 'previas', `${nome}.json`), dados);
    execSync('npx astro build', {
      cwd: raiz,
      stdio: 'inherit',
      env: { ...process.env, BASE: `/${nome}/`, OUT: `./dist-previas/${nome}` },
    });
  }
} finally {
  copyFileSync(backup, dados);
  if (existsSync(backup)) rmSync(backup);
}

// Demos premium (HTML estático com 3D): premium/<nome>/ → dist-previas/premium/<nome>/
const premium = resolve(raiz, 'premium');
if (existsSync(premium)) cpSync(premium, resolve(saida, 'premium'), { recursive: true });

// Raiz sem lista de clientes: cada prévia só é acessível por quem recebe o link.
writeFileSync(resolve(saida, 'index.html'), '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Prévias</title><p>Prévias de sites. Acesse pelo link que você recebeu.</p>');
writeFileSync(resolve(saida, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log(`OK: ${nomes.length} prévias em dist-previas/`);
