import type { Dataset, OsmRef, ParkingFeature, ShopFeature } from "../../src/data/types.ts";
import { position } from "./geometry.ts";
import { cleanText, fold, parseNumber } from "./text.ts";

export const OSM_SOURCE = "Dados © colaboradores do OpenStreetMap, licença ODbL.";

/** Um paraciclo do OSM a até isso de um oficial é tratado como o mesmo lugar. */
export const SAME_AS_OFFICIAL_METERS = 50;
/** Dois registros do OSM a até isso um do outro são repetidos. */
const SAME_PARKING_METERS = 10;
const SAME_SHOP_METERS = 50;

export type OsmElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  timestamp: string;
  tags: Record<string, string>;
};

function meters([lon1, lat1]: number[], [lon2, lat2]: number[]) {
  // Aproximação plana: suficiente para dezenas de metros nesta latitude.
  return Math.hypot((lon1 - lon2) * 110_700, (lat1 - lat2) * 110_600);
}

const coordinates = (e: OsmElement) => position([e.lon ?? e.center?.lon, e.lat ?? e.center?.lat]);

const ref = (e: OsmElement): OsmRef => ({
  url: `https://www.openstreetmap.org/${e.type}/${e.id}`,
  editedOn: e.timestamp.slice(0, 10),
});

/** Qualquer pessoa edita o OSM: só viram link endereços http(s). */
export function safeUrl(value: unknown): string | null {
  const text = cleanText(value);
  if (!text) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(withScheme);
    const web = url.protocol === "http:" || url.protocol === "https:";
    return web && url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
}

const DAYS: Record<string, string> = {
  Mo: "Seg", Tu: "Ter", We: "Qua", Th: "Qui", Fr: "Sex", Sa: "Sáb", Su: "Dom", PH: "Feriados",
};

/** Traduz os dias do formato "opening_hours" do OSM. */
export function formatHours(value: unknown): string | null {
  const text = cleanText(value);
  if (!text) return null;
  if (text === "24/7") return "24 horas";
  return text
    .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g, (day) => DAYS[day])
    .replace(/\boff\b/g, "fechado");
}

export function buildParking(elements: OsmElement[], official: ParkingFeature[]) {
  const dropped = { privados: 0, jaNoOficial: 0, repetidos: 0 };
  const features: ParkingFeature[] = [];

  for (const e of elements.filter((e) => e.tags.amenity === "bicycle_parking")) {
    const at = coordinates(e);
    const { access } = e.tags;
    if (access === "private" || access === "no") dropped.privados++;
    else if (official.some((o) => meters(at, o.geometry.coordinates) <= SAME_AS_OFFICIAL_METERS)) {
      dropped.jaNoOficial++;
    } else if (features.some((f) => meters(at, f.geometry.coordinates) <= SAME_PARKING_METERS)) {
      dropped.repetidos++;
    } else {
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: at },
        properties: {
          id: `osm-${e.type}-${e.id}`,
          name: cleanText(e.tags.name) ?? cleanText(e.tags.operator) ?? "Paraciclo sem nome",
          type: "paraciclo",
          racks: null,
          lockerSpots: null,
          hours: formatHours(e.tags.opening_hours),
          spots: parseNumber(e.tags.capacity) || null,
          customersOnly: access === "customers",
          osm: ref(e),
        },
      });
    }
  }
  return { features, dropped };
}

export function buildShops(elements: OsmElement[]) {
  const features: ShopFeature[] = [];
  let repeated = 0;

  for (const e of elements.filter((e) => e.tags.shop === "bicycle")) {
    const t = e.tags;
    const name = cleanText(t.name);
    if (!name) continue;
    const at = coordinates(e);
    const same = features.some(
      (f) =>
        fold(f.properties.name) === fold(name) &&
        meters(at, f.geometry.coordinates) <= SAME_SHOP_METERS,
    );
    if (same) {
      repeated++;
      continue;
    }
    const street = cleanText(t["addr:street"]);
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: at },
      properties: {
        id: `loja-osm-${e.type}-${e.id}`,
        name,
        address: street && [street, cleanText(t["addr:housenumber"])].filter(Boolean).join(", "),
        district: cleanText(t["addr:suburb"]),
        phone: cleanText(t.phone ?? t["contact:phone"]),
        website: safeUrl(t.website ?? t["contact:website"]),
        hours: formatHours(t.opening_hours),
        repairs: t["service:bicycle:repair"] === "yes",
        osm: ref(e),
      },
    });
  }
  return { features, repeated };
}

/** Mesma regra dos dados oficiais: nada de gravar uma resposta vazia ou encolhida. */
export function checkCount(name: string, count: number, previous: number | undefined) {
  if (count === 0) throw new Error(`${name}: o OpenStreetMap não devolveu nada`);
  if (previous && count < previous * 0.9) {
    throw new Error(`${name} encolheu de ${previous} para ${count}. Se for esperado, use --force.`);
  }
}

export function osmDataset<F extends ParkingFeature | ShopFeature>(
  features: F[],
  downloadedAt: string,
): Dataset<F> {
  return {
    type: "FeatureCollection",
    meta: { source: OSM_SOURCE, downloadedAt, dataYear: Number(downloadedAt.slice(0, 4)) },
    features,
  };
}
