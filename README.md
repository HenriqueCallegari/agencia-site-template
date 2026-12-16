# Template de site local (Astro)

Dois planos, um só código. Tudo que muda por cliente fica em `src/data/site.json`.

| Plano | Páginas | Campo `plano` |
|---|---|---|
| Presença | 1 página com âncoras | `presenca` |
| Profissional | Início, Serviços, Sobre, Galeria, Contato | `profissional` |

Temas (`tema`): `clinica` (serifada, verde-azulado), `urgencia` (vermelho, direto), `neutro` (azul).

## Uso

```bash
npm install
npm run usar -- urgencia-presenca   # copia um exemplo para src/data/site.json (veja a pasta exemplos/)
npm run dev                         # pré-visualização local
npm run build                       # gera a pasta dist/
npm run verificar                   # checklist automático do dist/
```

## Para cada cliente

1. Copie esta pasta (uma por cliente, sem compartilhar dados entre clientes).
2. Edite `src/data/site.json`: nome, textos, endereço, horários, **número de WhatsApp real** (só dígitos, com 55 + DDD), `url` do domínio.
3. Coloque fotos reais do cliente em `public/img/` (com autorização) e ajuste `galeria`. Informe `alt`, `largura` e `altura`.
4. `npm run build && npm run verificar`. Corrija todos os ERROS; leia os AVISOS (número fictício e domínio de exemplo devem sumir).
5. Publique o conteúdo de `dist/` na hospedagem **somente depois de o cliente aprovar por escrito**.

## O que o `verificar` checa
título e descrição, exatamente 1 h1 por página, `alt` nas imagens, link de WhatsApp válido, canonical, sitemap, robots, links internos, ausência de "lorem", formulário só com ação definida e contraste (WCAG AA) das cores dos temas.

## Limites (honestos)
- Não há formulário funcional por padrão: contato é por WhatsApp, telefone e e-mail. Para ativar, preencha `formulario.acao` com o endereço de um serviço de formulários que você escolher e testar. Isso também gera a página `/privacidade/` (texto-modelo: revise antes de usar).
- O verificador não mede desempenho real (Lighthouse). Meça o site publicado antes de entregar.
- Os dados dos exemplos são fictícios.

## Demos no Render
O arquivo `render.yaml` cria 3 sites estáticos de demonstração (barbearia, clínica e urgência) a partir deste repositório. Cada um tem a faixa "Site de demonstração" e `noindex`, para o Google não indexar.

1. Suba esta pasta para um repositório no GitHub (sem `node_modules` e `dist`).
2. No Render: New > Blueprint > escolha o repositório. Ele lê o `render.yaml` e cria os 3 serviços.
3. Se o nome `demo-barbearia` (etc.) já estiver em uso, o endereço muda: ajuste `url` no exemplo correspondente para o endereço real e faça novo deploy.

Sites de clientes reais continuam indo para a Hostinger, sem `"demo": true`.
