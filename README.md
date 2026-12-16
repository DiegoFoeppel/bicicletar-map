# Ciclofor – mapa cicloviário de Fortaleza

Mapa interativo das vias cicláveis, estações de bicicleta compartilhada e paraciclos de Fortaleza.
Projeto independente, **sem vínculo** com a Prefeitura nem com o sistema Bicicletar.

- Ciclovias, ciclofaixas e ciclorrotas coloridas pelo nível de proteção, com filtros
- Detalhes ao clicar em uma via, estação, paraciclo ou loja
- Lojas e oficinas de bicicleta, do OpenStreetMap
- Busca por nome ou bairro
- Tema claro/escuro; painel inferior no celular e lateral no desktop

Não há dados em tempo real: o app não sabe quantas bicicletas há em cada estação.

## Como funciona

É um app estático, sem backend. O script `npm run data:fetch` baixa as camadas do Fortaleza em
Mapas, normaliza, valida e grava os JSON em `public/data/`, que são versionados. O navegador só lê
esses arquivos.

Stack: React 19, TypeScript, Vite, Tailwind v4, shadcn, mapcn/MapLibre GL (mapa base do
OpenFreeMap), TanStack Query, Vitest.

## Rodando localmente

Precisa do Node 22.18 ou mais novo.

```bash
npm install
npm run dev
```

Outros comandos: `npm test`, `npm run lint`, `npm run build`, `npm run preview`.

Para atualizar os dados: `npm run data:fetch`, conferir o diff e fazer commit.

## Deploy (Vercel)

Importe o repositório na Vercel. O preset Vite funciona sem variáveis de ambiente; o `vercel.json`
só define o cache de `/data/*`.

## Dados

- Fonte: Prefeitura Municipal de Fortaleza - Fortaleza em Mapas (Ipplan Fortaleza). Acesso via API
  de Dados Abertos. A classificação de proteção das vias é deste projeto
  ([`scripts/lib/ways.ts`](scripts/lib/ways.ts)).
- Lojas e parte dos paraciclos: © colaboradores do OpenStreetMap, licença
  [ODbL](https://opendatacommons.org/licenses/odbl/). Atualize com `npm run data:fetch-osm`.
- Mapa base: © OpenStreetMap contributors, via OpenFreeMap e OpenMapTiles.

## Licença

A definir. Enquanto não houver um arquivo `LICENSE`, valem os direitos autorais padrão sobre o
código. Os dados seguem os termos da fonte, que exigem a citação acima.
