# Roadmap do Bicicletar

Mapa cicloviário de Fortaleza, interativo e estático. A **v1** vai até o fim da Fase 4.
Regras e detalhes dos dados estão em [`CLAUDE.md`](CLAUDE.md).

## Fase 0: Fundação

- [x] Criar o projeto com Vite, React e TypeScript
- [x] Configurar Tailwind v4, shadcn e o registro `@mapcn` (`components.json`)
- [x] Configurar ESLint, Vitest e o alias `@/`
- [x] `git init`, `.gitignore` e primeiro commit
- [x] Exibir o mapa centrado em Fortaleza

**Pronto quando:** o mapa abre com `npm run dev`, e `build`, `lint` e `test` passam.

## Fase 1: Dados

- [x] Script `data:fetch` para as camadas 578, 819, 576, 533 e 793
- [x] Normalizar nomes de campo, texto, datas e geometrias
- [x] Classificar cada via (ver abaixo)
- [x] Validar o resultado e falhar se uma camada vier vazia, inválida ou muito menor que a anterior
- [x] Gravar JSON em `public/data/`, com a data do download e o ano do dado
- [x] Testes da normalização e da classificação

**Pronto quando:** um único comando gera os JSON e os testes passam.

### Classes de qualidade

| Classe | Critério |
|---|---|
| Separada fisicamente | Ciclovia |
| Delimitada | Ciclofaixa com elemento físico (tachão, balizador, gelo baiano, jardineira etc.) |
| Pintada | Ciclofaixa só com pintura ou buffer |
| Compartilhada | Ciclorrota |
| Sem informação | Ciclofaixa sem separador informado |

Quando uma via tem mais de um elemento (ex.: "buffer e tachões"), vale o mais protetor.

Resultado em 13/12/2026: 176 separadas, 345 delimitadas, 7 pintadas, 7 sem informação e
40 compartilhadas. Como quase toda ciclofaixa é "delimitada", vale decidir na Fase 2 se essa classe
precisa ser dividida (ex.: com balizador ou buffer × só tachão).

## Fase 2: Vias no mapa

- [ ] Desenhar as linhas com cor por classe (cores e traços distinguíveis também sem depender só da cor)
- [ ] Legenda
- [ ] Filtros por tipo e classe
- [ ] Clique na via: nome, trecho, tipo, separação, pavimento, sentido, extensão e ano de implantação

**Pronto quando:** toda via é clicável, inclusive no celular.

## Fase 3: Estações e paraciclos

- [ ] Marcadores com agrupamento (cluster)
- [ ] Ficha da estação: nome, bairro, regional, vagas cadastradas, inauguração
- [ ] Ficha do paraciclo: local, tipo, quantidade, horário do bicicletário
- [ ] Busca por nome e bairro
- [ ] Ligar e desligar camadas

**Pronto quando:** todo marcador é clicável.

## Fase 4: Publicar a v1

- [ ] Painel lateral no desktop e painel inferior no celular
- [ ] Tema claro e escuro
- [ ] Janela "Sobre e fontes", com a atribuição da prefeitura, do OpenStreetMap e o aviso de projeto independente
- [ ] README
- [ ] Deploy na Vercel, com cache de `/data/*`

**Pronto quando:** está no ar e dá para usar no celular.

---

## Depois da v1

### Fase 5: No caminho

- [ ] "Perto de mim": estação, paraciclo e via mais próximos
- [ ] PWA instalável, com os dados disponíveis offline

### Fase 6: Mais dados

- [ ] Ciclofaixa de Lazer (795)
- [ ] Próximas implantações (818)
- [ ] Vias readequadas para 50 km/h (830)
- [ ] Faixas elevadas (832)
- [ ] Atualização automática dos dados (GitHub Action)

## Ideias a investigar

Nada aqui está comprometido.

- **Rotas por bike:** precisa da malha de ruas do OpenStreetMap (licença ODbL) e de um motor de rotas.
  Pode exigir servidor.
- **Estatísticas de uso:** o portal `dados.fortaleza.ce.gov.br` tem CSVs de viagens de 2014 a 2025
  (dezenas de MB por ano), que teriam de ser agregados pelo script. Conferir a licença antes: o campo
  está em branco no portal.
- **Disponibilidade em tempo real:** não achei API pública.
