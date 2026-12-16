import type { LayerName } from "@/components/LayerToggles";
import type { ParkingFeature, ShopFeature, StationFeature, WayFeature } from "@/data/types";

export type SearchItem = {
  id: string;
  layer: LayerName;
  title: string;
  subtitle: string;
  /** Nome e bairro sem acentos, já pronto para comparar. */
  text: string;
};

export const fold = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

const item = (
  id: string,
  layer: LayerName,
  title: string,
  subtitle: string,
  districts: string,
): SearchItem => ({ id, layer, title, subtitle, text: fold(`${title} ${districts}`) });

export function buildIndex(
  ways: WayFeature[],
  stations: StationFeature[],
  parking: ParkingFeature[],
  shops: ShopFeature[] = [],
): SearchItem[] {
  return [
    ...stations.map(({ properties: p }) =>
      item(p.id, "estacoes", p.name, p.district ?? "", p.district ?? ""),
    ),
    ...shops.map(({ properties: p }) =>
      item(p.id, "lojas", p.name, p.district ?? p.address ?? "", p.district ?? ""),
    ),
    // uma avenida tem vários trechos: o subtítulo é o que os distingue
    ...ways.map(({ properties: p }) =>
      item(p.id, "vias", p.name, p.stretch ?? p.districts.join(", "), p.districts.join(" ")),
    ),
    // sem nome, um paraciclo não ajuda a buscar
    ...parking
      .filter(({ properties: p }) => p.name !== "Paraciclo sem nome")
      .map(({ properties: p }) => item(p.id, "paraciclos", p.name, "", "")),
  ];
}

/** Todas as palavras precisam aparecer no nome ou bairro. Limita os resultados por camada. */
export function search(index: SearchItem[], query: string, perLayer = 8): SearchItem[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const count: Partial<Record<LayerName, number>> = {};
  return index.filter((entry) => {
    if (!words.every((word) => entry.text.includes(word))) return false;
    count[entry.layer] = (count[entry.layer] ?? 0) + 1;
    return count[entry.layer]! <= perLayer;
  });
}
