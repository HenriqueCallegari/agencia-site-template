// Uso: npm run usar -- <nome-do-exemplo>
// Copia exemplos/<nome>.json para src/data/site.json (substitui o conteúdo atual).
import { readdirSync, copyFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pasta = resolve(raiz, 'exemplos');
const nomes = readdirSync(pasta).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));

const escolhido = process.argv[2];
if (!escolhido || !nomes.includes(escolhido)) {
  console.error('Escolha um exemplo. Disponíveis:\n  ' + nomes.join('\n  '));
  console.error('\nExemplo: npm run usar -- ' + nomes[0]);
  process.exit(1);
}

const origem = resolve(pasta, `${escolhido}.json`);
const destino = resolve(raiz, 'src/data/site.json');
if (!existsSync(origem)) process.exit(1);
copyFileSync(origem, destino);
console.log(`OK: src/data/site.json agora usa "${escolhido}". Rode "npm run dev" para ver.`);
