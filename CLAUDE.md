# CLAUDE.md

Orientações para o Claude Code neste repositório.

## O projeto

**Ciclofor** é um app web estático de mapa cicloviário de Fortaleza. Ele pega os dados abertos da
prefeitura e deixa clicar em cada via, estação e paraciclo, o que o mapa oficial não faz bem.

- **Escopo:** só Fortaleza.
- **v1:** mapa das vias (ciclovias, ciclofaixas, ciclorrotas), estações Bicicletar e paraciclos, mais
  lojas de bicicleta e paraciclos extras do OpenStreetMap.
- **Fora da v1:** "perto de mim", PWA offline, rotas.

As fases e o que falta fazer estão em [`ROADMAP.md`](ROADMAP.md).

**Estado atual:** Fases 0 a 3 concluídas (vias, estações e paraciclos no mapa, com fichas, filtros,
camadas e busca). A Fase 4 está pronta no código; falta o deploy na Vercel. O que
estiver marcado como **previsto** ainda não existe. Atualize este arquivo quando passar a existir.

## Stack

React 19, TypeScript, Vite, Tailwind v4, shadcn, mapcn (MapLibre GL, mapa base do OpenFreeMap),
TanStack Query, Vitest. Deploy previsto na Vercel.

Sem backend, sem Next.js e sem Mapbox. Se algo passar a exigir servidor, avise antes de implementar.

## Comandos

- `npm run dev`: servidor de desenvolvimento
- `npm run build`: `tsc -b && vite build`
- `npm run lint`: ESLint (ignora `src/components/ui`, que é gerado)
- `npm test`: Vitest, uma execução
- `npm run data:fetch`: baixa, limpa, valida e grava os dados em `public/data/` (Node 22.18+). Falha
  se uma camada vier vazia, sem os campos esperados ou com menos de 90% do total anterior
  (`-- --force` ignora só a comparação de total)
- `npm run data:fetch-osm`: gera `lojas.json` e `paraciclos-osm.json` a partir do Overpass. Rode
  depois do `data:fetch`, que é usado para não repetir paraciclos

## Estrutura

```
scripts/          fetch-data.ts e fetch-osm.ts; lib/ tem a normalização, a classificação e a validação
public/data/      vias.json, estacoes.json e paraciclos.json, lojas.json, paraciclos-osm.json (gerados)
src/components/   telas e componentes (ui/ é gerado por shadcn e mapcn)
src/data/         cidade, types.ts (formato dos JSON) e load.ts (carga)
src/hooks/        useDatasets, use-mobile
src/lib/          funções puras: estilos, filtros, busca, distância, formatação, utilidades do mapa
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
- Mostre o ano do dado na interface: ele fica, com o nome curto da prefeitura, no crédito do canto do
  mapa. O texto completo da atribuição fica em "Sobre e fontes".
- **Não sugira tempo real.** "Vagas atuais" é a capacidade cadastrada, não a quantidade de bikes
  disponíveis.
- Use a camada 533 para estações. A camada Unimed (374) não se soma a ela: 93 das suas 94 estações
  já estão na 533.
- "Protegida" só existe nas ciclovias. A qualidade de uma via vem da camada mais o campo
  `elementos_de_separacao` e
  `separacao_agregado` juntos (o segundo sozinho perde informação). Regra em `scripts/lib/ways.ts`.
- `pavimento` e os campos de separação têm variações de caixa e grafia e valores vazios. Normalize no
  script, não na interface.
- O navegador só lê `public/data/`, nunca a API da prefeitura.
- Não edite `public/data/` à mão. Corrija o script e gere de novo.

### OpenStreetMap

- Licença ODbL: crédito visível, e os dados ficam em arquivos separados dos oficiais.
- É dado de voluntários: a ficha avisa, mostra a data da última edição e leva à página do item.
  Paraciclo do OSM tem borda tracejada.
- Paraciclo do OSM a até 50 m de um oficial é descartado, assim como os privados e os repetidos
  (`scripts/lib/osm.ts`).
- Qualquer pessoa edita o OSM: só vira link o que for endereço http(s).
- Estações do OSM não são usadas; as da prefeitura são mais completas.

## Mapa

- As vias são desenhadas por `WaysLayer`: o `MapGeoJSON` do mapcn só responde a clique em áreas.
- Desenhe acima das ruas do mapa base usando `labelLayerId`; o primeiro rótulo do estilo escuro fica
  abaixo das ruas.
- O mapa abre numa visão simples (uma cor; espessura e traço indicam o tipo); o botão "Ver nível de
  proteção" mostra uma cor por classe.
- Cores e traços das classes ficam só em `src/lib/ways.ts`; dos marcadores (neutras, uma versão por tema), em
  `src/lib/markerIcons.ts`.
- Ao abrir, só vias e estações; lojas e paraciclos começam desligados.
- Estações e lojas têm ícone; paraciclos, a letra "P". Grupos não mostram número: um anel
  em volta indica o agrupamento. Nomes aparecem ao
  passar o mouse e, para estações e lojas, no próprio mapa a partir do zoom 15.
- Num mesmo toque vale a prioridade estação > loja > paraciclo > via.
- O worker do MapLibre é servido pelo app, numa alteração manual em `src/components/ui/map.tsx`.
  O original o baixa de unpkg.com, e o primeiro desenho chegou a levar 30 s.

## Convenções

- Interface em pt-BR, mobile first.
- `@/` aponta para `src/`. Em `scripts/`, o Node roda o TypeScript direto: use import relativo com
  `.ts`, sem `@/`.
- Testes rodam em jsdom, sem WebGL: simule `@/components/ui/map` e confira o mapa no navegador.
- Testes ao lado do código (`src/**/*.test.{ts,tsx}`).
- Toda tela do painel usa o mesmo rodapé (`PanelFooter`), com "Sobre e fontes" na base; só item do
  OpenStreetMap leva um aviso acima.

## Git

**Não commite nem envie nada antes de o usuário conferir a mudança no app e aprovar.** Testes
passando não substituem isso. Termine o trabalho, diga onde ver e espere.

Depois do ok:

1. Rode `npm test`, `npm run lint` e `npm run build` antes de cada commit.
2. Faça commits pequenos, separados por assunto, em inglês e no padrão convencional (`feat:`,
   `fix:`, `docs:`, `style:`, `refactor:`, `test:`, `chore:`). Mudança trivial vai junto de outra
   relacionada.
3. Envie (`git push`) só o que foi aprovado. Com o deploy ligado, push na `main` publica o app.

- Ajustes pequenos vão direto na `main`. Mudança grande, que pode quebrar o que já funciona, vai num
  branch `feat/...` ou `fix/...`, como no Metrofor, e entra na `main` depois do ok. Sem pull request,
  a não ser que o usuário peça.
- Para corrigir algo já enviado, o padrão é um commit novo. Reescrever histórico (rebase e
  `push --force-with-lease`) só com a confirmação do usuário naquele momento.

## Referência

O Metrofor web (`C:\Programming\metrofor-web\frontend-gtfs-metrofor`) usa a mesma stack e o mesmo
modo estático. Antes de escrever um componente do zero, veja se há um lá para adaptar.
