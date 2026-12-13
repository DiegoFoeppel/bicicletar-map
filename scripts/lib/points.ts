import type { ParkingFeature, StationFeature } from "../../src/data/types.ts";
import { position } from "./geometry.ts";
import type { SourceFeature } from "./source.ts";
import { cleanText, fold, parseDate, parseNumber } from "./text.ts";

/** A fonte entrega MultiPoint com um único ponto. */
function point(source: SourceFeature, id: string): [number, number] {
  const geometry = source.geometry;
  if (geometry?.type === "Point") return position(geometry.coordinates);
  if (
    geometry?.type === "MultiPoint" &&
    Array.isArray(geometry.coordinates) &&
    geometry.coordinates.length === 1
  ) {
    return position(geometry.coordinates[0]);
  }
  throw new Error(`${id}: geometria inesperada (${geometry?.type})`);
}

export function normalizeStation(source: SourceFeature): StationFeature {
  const p = source.properties;
  const id = `estacao-${p.id}`;
  return {
    type: "Feature",
    geometry: { type: "Point", coordinates: point(source, id) },
    properties: {
      id,
      name: cleanText(p.nome) ?? "Estação sem nome",
      district: cleanText(p.bairro),
      region: cleanText(p.regional),
      docks: parseNumber(p["vagas atuais"]),
      openedOn: parseDate(p["data inauguraÇÃo"]),
      mini: fold(p.tipo).includes("mini"),
      sponsor: cleanText(p.patrocinador),
    },
  };
}

export function normalizeParking(source: SourceFeature): ParkingFeature {
  const p = source.properties;
  const id = `paraciclo-${p.id}`;
  const hours = cleanText(p["horário de funcionamento"]);
  return {
    type: "Feature",
    geometry: { type: "Point", coordinates: point(source, id) },
    properties: {
      id,
      name: cleanText(p.local) ?? "Local sem nome",
      type: fold(p.tipo).startsWith("bicicletario") ? "bicicletario" : "paraciclo",
      racks: parseNumber(p["quantidade de paraciclos"]),
      lockerSpots: parseNumber(p["número de vagas em bicletário"]),
      hours: fold(hours) === "nao se aplica" ? null : hours,
    },
  };
}
