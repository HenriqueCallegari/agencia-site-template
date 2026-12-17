import data from '../data/site.json';

export const site = data;

/** Prefixa um caminho interno com a base do site (vazia no site normal, /nome/ nas prévias). */
export function url(caminho: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  return caminho.startsWith('/') ? `${base}${caminho}` : caminho;
}

export const ehProfissional = site.plano === 'profissional';

/** Link do WhatsApp com mensagem pronta. O número vem só com dígitos, com DDI (55) e DDD. */
export function waLink(mensagem?: string): string {
  const numero = site.negocio.whatsapp.replace(/\D/g, '');
  const texto = encodeURIComponent(mensagem ?? site.negocio.mensagemWhatsapp);
  return `https://wa.me/${numero}?text=${texto}`;
}

/** Link para ligar: só dígitos do telefone, com +55. */
export function telLink(): string {
  const d = site.negocio.telefone.replace(/\D/g, '');
  return `tel:+55${d}`;
}

/** Peça ao lado do título do hero. Cada tema tem um padrão; "hero.destaque" no JSON troca. */
const destaquePadrao: Record<string, string> = {
  barbearia: 'precos',
  clinica: 'horarios',
  urgencia: 'telefone',
  neutro: 'horarios',
};
export const destaqueHero: string = (site.hero as { destaque?: string }).destaque || destaquePadrao[site.tema] || 'horarios';

export interface ItemMenu {
  href: string;
  rotulo: string;
}

/** Presença: uma página, com âncoras. Profissional: até 5 páginas. */
export const menu: ItemMenu[] = ehProfissional
  ? [
      { href: url('/'), rotulo: 'Início' },
      { href: url('/servicos/'), rotulo: 'Serviços' },
      { href: url('/sobre/'), rotulo: 'Sobre' },
      { href: url('/galeria/'), rotulo: 'Galeria' },
      { href: url('/contato/'), rotulo: 'Contato' },
    ]
  : [
      { href: '#servicos', rotulo: 'Serviços' },
      { href: '#contato', rotulo: 'Contato' },
    ];

export const temPrivacidade = Boolean(site.formulario.acao);

/** Páginas que o build gera. A de privacidade só existe quando há formulário. */
export function paginasAtivas(): string[] {
  const paginas = ehProfissional ? ['inicio', 'servicos', 'sobre', 'galeria', 'contato'] : ['inicio'];
  if (temPrivacidade) paginas.push('privacidade');
  return paginas;
}

/** Dados estruturados de negócio local (JSON-LD) para o Google. */
export function jsonLd() {
  const n = site.negocio;
  return {
    '@context': 'https://schema.org',
    '@type': n.tipoSchema || 'LocalBusiness',
    name: n.nome,
    description: n.descricao,
    url: site.url,
    telephone: n.telefone,
    email: n.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: n.endereco,
      addressLocality: n.cidade,
      addressRegion: n.uf,
      addressCountry: 'BR',
    },
    openingHours: n.horarios.map((h) => `${h.dias}: ${h.horas}`),
  };
}
