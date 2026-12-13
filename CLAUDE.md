# CLAUDE.md

Orientações para o Claude Code neste repositório.

## O projeto

**Bicicletar** é um app web estático de mapa cicloviário de Fortaleza. Ele pega os dados abertos da
prefeitura e deixa clicar em cada via, estação e paraciclo, o que o mapa oficial não faz bem.

- **Escopo:** só Fortaleza.
- **v1:** mapa das vias (ciclovias, ciclofaixas, ciclorrotas), estações Bicicletar e paraciclos.
- **Fora da v1:** "perto de mim", PWA offline, rotas.

As fases e o que falta fazer estão em [`ROADMAP.md`](ROADMAP.md).

**Estado atual:** só há documentação. Tudo o que está descrito abaixo como comando, pasta ou código
está **previsto**. Atualize este arquivo quando cada parte passar a existir.

## Stack (prevista)

React 19, TypeScript, Vite, Tailwind v4, shadcn, mapcn (MapLibre GL, mapa base do OpenFreeMap),
TanStack Query, Vitest, deploy na Vercel.

Sem backend, sem Next.js e sem Mapbox. Se algo passar a exigir servidor, avise antes de implementar.

## Comandos (previstos)

- `npm run dev`: servidor de desenvolvimento
- `npm run build`: `tsc -b && vite build`
- `npm run lint`: ESLint
- `npm test`: Vitest, uma execução
- `npm run data:fetch`: baixa, limpa, valida e grava os dados em `public/data/`

## Estrutura (prevista)

```
scripts/          download e normalização dos dados
public/data/      JSON gerado, versionado no Git
src/components/   telas e componentes (ui/ é gerado por shadcn e mapcn)
src/data/         carga e consultas dos JSON
src/hooks/
src/lib/          funções puras (geo, classificação de vias)
```

## Dados

Fonte: **Fortaleza em Mapas**, `https://mapas.fortaleza.ce.gov.br/api/download/geojson/{id}`, sem chave.

| Camada | ID | Itens em 13/12/2026 | Geometria |
|---|---|---|---|
| Ciclovias | 578 | 176 | LineString |
| Ciclofaixas | 819 | 359 | MultiLineString |
| Ciclorrotas | 576 | 40 | MultiLineString |
| Estações Bicicletar (Prefeitura) | 533 | 270 | MultiPoint |
| Estacionamento de bicicleta | 793 | 301 | |

Regras:

- **Atribuição obrigatória**, visível no app e no README: "Fonte: Prefeitura Municipal de Fortaleza -
  Fortaleza em Mapas (Ipplan Fortaleza). Acesso via API de Dados Abertos."
- Mostre o ano do dado na interface.
- **Não sugira tempo real.** "Vagas atuais" é a capacidade cadastrada, não a quantidade de bikes
  disponíveis.
- Use a camada 533 para estações. A camada Unimed (374) não se soma a ela: 93 das suas 94 estações
  já estão na 533.
- "Protegida" só existe nas ciclovias. A qualidade de uma via vem da camada mais o campo
  `separacao_agregado`.
- `pavimento` e `separacao_agregado` têm variações de caixa e grafia e valores vazios. Normalize no
  script, não na interface.
- O navegador só lê `public/data/`, nunca a API da prefeitura.
- Não edite `public/data/` à mão. Corrija o script e gere de novo.

## Convenções

- Interface em pt-BR, mobile first.
- `@/` aponta para `src/`.
- Testes ao lado do código (`src/**/*.test.{ts,tsx}`).
- Commits pequenos e separados por assunto. Mudanças triviais vão junto de outras relacionadas.

## Referência

O Metrofor web (`C:\Programming\metrofor-web\frontend-gtfs-metrofor`) usa a mesma stack e o mesmo
modo estático. Antes de escrever um componente do zero, veja se há um lá para adaptar.
