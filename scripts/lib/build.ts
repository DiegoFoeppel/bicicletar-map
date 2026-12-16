import type { Dataset, ParkingFeature, StationFeature, WayFeature, WayKind } from "../../src/data/types.ts";
import { normalizeParking, normalizeStation } from "./points.ts";
import type { SourceFeature } from "./source.ts";
import { parseNumber } from "./text.ts";
import { normalizeWay } from "./ways.ts";

export const SOURCE =
  "Fonte: Prefeitura Municipal de Fortaleza - Fortaleza em Mapas (Ipplan Fortaleza). " +
  "Acesso via API de Dados Abertos.";

/** Uma camada com menos que isso do total anterior é tratada como defeito. */
const MIN_RATIO = 0.9;

// requiredKeys: se a fonte renomear um campo, falha em vez de gravar tudo vazio.
export const LAYERS = {
  ciclovia: { id: 578, requiredKeys: ["name", "protegida", "elementos_de_separacao"] },
  ciclofaixa: { id: 819, requiredKeys: ["name", "elementos_de_separacao", "separacao_agregado"] },
  ciclorrota: { id: 576, requiredKeys: ["name", "trecho"] },
  estacoes: { id: 533, requiredKeys: ["id", "nome", "vagas atuais"] },
  paraciclos: { id: 793, requiredKeys: ["id", "local", "tipo"] },
} as const;

export type LayerName = keyof typeof LAYERS;
export type Sources = Record<LayerName, SourceFeature[]>;
export type Counts = Partial<Record<LayerName, number>>;

export type Datasets = {
  vias: Dataset<WayFeature>;
  estacoes: Dataset<StationFeature>;
  paraciclos: Dataset<ParkingFeature>;
};

function checkLayer(name: LayerName, features: SourceFeature[], previous: number | undefined) {
  if (features.length === 0) throw new Error(`Camada ${name} veio vazia`);
  const missing = LAYERS[name].requiredKeys.filter((key) => !(key in features[0].properties));
  if (missing.length > 0) {
    throw new Error(`Camada ${name} sem os campos: ${missing.join(", ")}`);
  }
  if (previous && features.length < previous * MIN_RATIO) {
    throw new Error(
      `Camada ${name} encolheu de ${previous} para ${features.length}. ` +
        "Se for esperado, rode com --force.",
    );
  }
}

function dataset<F extends WayFeature | StationFeature | ParkingFeature>(
  features: F[],
  sources: SourceFeature[],
  downloadedAt: string,
): Dataset<F> {
  const ids = new Set(features.map((f) => f.properties.id));
  if (ids.size !== features.length) throw new Error("Há IDs repetidos na fonte");

  const years = sources.map((s) => parseNumber(s.properties.ano)).filter((y) => y !== null);
  if (years.length === 0) throw new Error("A fonte não informa o ano dos dados");

  return {
    type: "FeatureCollection",
    meta: { source: SOURCE, downloadedAt, dataYear: Math.max(...years) },
    features,
  };
}

export function buildDatasets(
  sources: Sources,
  previous: Counts,
  downloadedAt: string,
): Datasets {
  for (const name of Object.keys(LAYERS) as LayerName[]) {
    checkLayer(name, sources[name], previous[name]);
  }

  const kinds: WayKind[] = ["ciclovia", "ciclofaixa", "ciclorrota"];
  return {
    vias: dataset(
      kinds.flatMap((kind) => sources[kind].map((f, i) => normalizeWay(f, kind, i))),
      kinds.flatMap((kind) => sources[kind]),
      downloadedAt,
    ),
    estacoes: dataset(sources.estacoes.map(normalizeStation), sources.estacoes, downloadedAt),
    paraciclos: dataset(sources.paraciclos.map(normalizeParking), sources.paraciclos, downloadedAt),
  };
}

export function countLayers({ vias, estacoes, paraciclos }: Partial<Datasets>): Counts {
  const ways = (kind: WayKind) => vias?.features.filter((f) => f.properties.kind === kind).length;
  return {
    ciclovia: ways("ciclovia"),
    ciclofaixa: ways("ciclofaixa"),
    ciclorrota: ways("ciclorrota"),
    estacoes: estacoes?.features.length,
    paraciclos: paraciclos?.features.length,
  };
}

/** Uma feature por linha: arquivo pequeno e diff legível no Git. */
export function serialize(data: { meta: object; features: object[] }): string {
  const features = data.features.map((f) => JSON.stringify(f)).join(",\n");
  return `{"type":"FeatureCollection","meta":${JSON.stringify(data.meta)},"features":[\n${features}\n]}\n`;
}
