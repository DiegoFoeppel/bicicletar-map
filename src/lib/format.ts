import type { Direction, Pavement, Separator, WayFeature } from "@/data/types";

export const DIRECTION_LABELS: Record<Direction, string> = {
  bidirecional: "Mão dupla (bidirecional)",
  unidirecional: "Mão única",
  "unidirecional-bilateral": "Mão única em cada lado da via",
};

const PAVEMENT_LABELS: Record<Pavement, string> = {
  asfalto: "asfalto",
  concreto: "concreto",
  intertravado: "piso intertravado",
};

const SEPARATOR_LABELS: Record<Separator, string> = {
  canteiro: "canteiro",
  tachao: "tachões",
  balizador: "balizadores",
  jardineira: "jardineiras",
  "gelo-baiano": "gelo-baiano",
  mureta: "mureta",
  defensa: "defensas metálicas",
  bloco: "blocos de concreto",
  buffer: "faixa de buffer",
  pintura: "pintura",
};

const sentence = (items: string[]) => {
  const text = new Intl.ListFormat("pt-BR").format(items);
  return text && text[0].toUpperCase() + text.slice(1);
};

export const formatPavement = (values: Pavement[]) =>
  sentence(values.map((value) => PAVEMENT_LABELS[value]));

export const formatSeparators = (values: Separator[]) =>
  sentence(values.map((value) => SEPARATOR_LABELS[value]));

export const formatKm = (km: number) =>
  `${km.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} km`;

/** "aaaa-mm-dd" para "dd/mm/aaaa", sem passar por Date (evita erro de fuso). */
export const formatDate = (iso: string) => iso.split("-").reverse().join("/");

/** Retângulo [oeste, sul] – [leste, norte] que contém a via. */
export function wayBounds({ geometry }: WayFeature): [[number, number], [number, number]] {
  const points =
    geometry.type === "LineString" ? geometry.coordinates : geometry.coordinates.flat();
  const lons = points.map((p) => p[0]);
  const lats = points.map((p) => p[1]);
  return [
    [Math.min(...lons), Math.min(...lats)],
    [Math.max(...lons), Math.max(...lats)],
  ];
}
