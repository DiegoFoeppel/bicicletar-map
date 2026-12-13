import type {
  Direction,
  Pavement,
  ProtectionClass,
  Separator,
  WayFeature,
  WayKind,
} from "../../src/data/types.ts";
import { line } from "./geometry.ts";
import type { SourceFeature } from "./source.ts";
import { cleanText, fold, parseDate, parseNumber, splitList } from "./text.ts";

const SEPARATORS: [RegExp, Separator][] = [
  [/canteiro/, "canteiro"],
  [/tach/, "tachao"],
  [/balizador/, "balizador"],
  [/jardineira/, "jardineira"],
  [/gelo baiano/, "gelo-baiano"],
  [/mureta/, "mureta"],
  [/defensa/, "defensa"],
  [/bloco/, "bloco"],
  [/buffer/, "buffer"],
  [/pintura/, "pintura"],
];

/**
 * Lê os dois campos da fonte: `separacao_agregado` sozinho perde informação
 * (ex.: "Buffer" para "Buffer, balizadores e tachões").
 */
export function parseSeparators(properties: Record<string, unknown>): Separator[] {
  const text = `${fold(properties.elementos_de_separacao)} ${fold(properties.separacao_agregado)}`;
  return SEPARATORS.filter(([pattern]) => pattern.test(text)).map(([, name]) => name);
}

export function classify(kind: WayKind, separators: Separator[]): ProtectionClass {
  if (kind === "ciclovia") return "separada";
  if (kind === "ciclorrota") return "compartilhada";
  if (separators.length === 0) return "sem-informacao";
  const physical = separators.filter((s) => s !== "buffer" && s !== "pintura");
  if (physical.length === 0) return "pintada";
  // reforçada: algo além do tachão (balizador, jardineira etc.) ou uma faixa de buffer
  const onlyStuds = physical.every((s) => s === "tachao") && !separators.includes("buffer");
  return onlyStuds ? "tachao" : "reforcada";
}

export function parsePavement(value: unknown): Pavement[] {
  const text = fold(value);
  return (["asfalto", "concreto", "intertravado"] as const).filter((p) => text.includes(p));
}

export function parseDirection(value: unknown): Direction | null {
  const text = fold(value);
  if (!text) return null;
  if (text.startsWith("uni")) {
    return /bilateral|ambos|cada lado/.test(text) ? "unidirecional-bilateral" : "unidirecional";
  }
  // "includes" cobre erros de digitação como "BGidirecional"
  return text.includes("direcional") ? "bidirecional" : null;
}

export function normalizeWay(source: SourceFeature, kind: WayKind, index: number): WayFeature {
  const p = source.properties;
  const id = `${kind}-${index + 1}`;
  const geometry = source.geometry;
  const separators = parseSeparators(p);
  const refYear = parseNumber(p.anoref);

  let shape: WayFeature["geometry"];
  if (geometry?.type === "LineString") {
    shape = { type: "LineString", coordinates: line(geometry.coordinates) };
  } else if (geometry?.type === "MultiLineString" && Array.isArray(geometry.coordinates)) {
    shape = { type: "MultiLineString", coordinates: geometry.coordinates.map(line) };
  } else {
    throw new Error(`${id}: geometria inesperada (${geometry?.type})`);
  }

  return {
    type: "Feature",
    geometry: shape,
    properties: {
      id,
      kind,
      protection: classify(kind, separators),
      name: cleanText(p.name) ?? "Via sem nome",
      stretch: cleanText(p.trecho),
      position: cleanText(p.posicao_na_via),
      direction: parseDirection(p.sentido_de_circulacao),
      pavement: parsePavement(p.pavimento),
      separators,
      // ciclovias usam "extenssao_km"; as outras camadas, "extensao_km"
      lengthKm: parseNumber(p.extensao_km ?? p.extenssao_km),
      openedOn: parseDate(p.data_de_implantacao),
      districts: splitList(p.bairros),
      refYear: refYear !== null && refYear >= 2000 && refYear <= 2100 ? refYear : null,
    },
  };
}
