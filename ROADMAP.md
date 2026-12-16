# Roadmap do Ciclofor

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
| Reforçada | Ciclofaixa com balizador, jardineira, gelo baiano etc., ou tachão com buffer |
| Só tachão | Ciclofaixa cujo único elemento físico é o tachão |
| Pintada | Ciclofaixa só com pintura ou buffer |
| Compartilhada | Ciclorrota |
| Sem informação | Ciclofaixa sem separador informado |

Quando uma via tem mais de um elemento (ex.: "buffer e tachões"), vale o mais protetor.

Resultado em 13/12/2026: 176 separadas, 107 reforçadas, 238 só tachão, 7 pintadas, 7 sem
informação e 40 compartilhadas.

## Fase 2: Vias no mapa

- [x] Desenhar as linhas com cor por classe (cores e traços distinguíveis também sem depender só da cor)
- [x] Legenda
- [x] Filtros por tipo e classe
- [x] Clique na via: nome, trecho, tipo, separação, pavimento, sentido, extensão e ano de implantação

**Pronto quando:** toda via é clicável, inclusive no celular.

## Fase 3: Estações e paraciclos

- [x] Marcadores com agrupamento (cluster)
- [x] Ficha da estação: nome, bairro, regional, vagas cadastradas, inauguração
- [x] Ficha do paraciclo: local, tipo, quantidade, horário do bicicletário
- [x] Busca por nome e bairro
- [x] Ligar e desligar camadas

**Pronto quando:** todo marcador é clicável.

## Fase 4: Publicar a v1

- [x] Painel lateral no desktop e painel inferior no celular (feito na Fase 2)
- [x] Tema claro e escuro (feito na Fase 0)
- [x] Janela "Sobre e fontes", com a atribuição da prefeitura, do OpenStreetMap e o aviso de projeto independente
- [x] README
- [x] `vercel.json` com cache de `/data/*`
- [ ] Deploy na Vercel (importar o repositório)

**Pronto quando:** está no ar e dá para usar no celular.

---

## Depois da v1

### Extra da v1: OpenStreetMap

- [x] Lojas e oficinas de bicicleta
- [x] Paraciclos que faltam na fonte oficial, sem repetir os dela
- [ ] Conferir na rua uma amostra dos dados do OSM

## Fase 5: No caminho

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
