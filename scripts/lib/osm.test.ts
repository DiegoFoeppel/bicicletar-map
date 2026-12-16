import { describe, expect, it } from "vitest";
import type { ParkingFeature } from "../../src/data/types.ts";
import { buildParking, buildShops, checkCount, formatHours, safeUrl, type OsmElement } from "./osm.ts";

const node = (id: number, lon: number, tags: Record<string, string>): OsmElement => ({
  type: "node", id, lon, lat: -3.73, timestamp: "2026-03-04T10:00:00Z", tags,
});
const parking = (id: number, lon: number, extra: Record<string, string> = {}) =>
  node(id, lon, { amenity: "bicycle_parking", ...extra });

// 0,0001 grau de longitude são cerca de 11 m
const official = [{ geometry: { type: "Point", coordinates: [-38.5, -3.73] } } as ParkingFeature];

describe("buildParking", () => {
  it("descarta privados, os que já são oficiais e os repetidos", () => {
    const { features, dropped } = buildParking(
      [
        parking(1, -38.5003), // ~33 m do oficial
        parking(2, -38.501, { capacity: "12", access: "customers" }), // ~110 m
        parking(3, -38.50105), // ~6 m do anterior
        parking(4, -38.51, { access: "private" }),
      ],
      official,
    );
    expect(dropped).toEqual({ privados: 1, jaNoOficial: 1, repetidos: 1 });
    expect(features.map((f) => f.properties)).toMatchObject([
      {
        id: "osm-node-2",
        name: "Paraciclo sem nome",
        spots: 12,
        customersOnly: true,
        osm: { url: "https://www.openstreetmap.org/node/2", editedOn: "2026-03-04" },
      },
    ]);
  });
});

describe("buildShops", () => {
  it("monta o endereço e junta registros repetidos da mesma loja", () => {
    const shop = { shop: "bicycle", name: "Bike Alfa", "addr:street": "Rua A", "addr:housenumber": "10" };
    const { features, repeated } = buildShops([
      node(1, -38.5, { ...shop, "service:bicycle:repair": "yes" }),
      node(2, -38.5001, shop),
    ]);
    expect(repeated).toBe(1);
    expect(features[0].properties).toMatchObject({ address: "Rua A, 10", repairs: true, website: null });
  });
});

describe("valores do OSM", () => {
  it("só aceita links de sites", () => {
    expect(safeUrl("exemplo.com.br/loja")).toBe("https://exemplo.com.br/loja");
    expect(safeUrl("javascript:alert(1)")).toBeNull();
    expect(safeUrl("data:text/html,x")).toBeNull();
    expect(safeUrl("sem site")).toBeNull();
  });

  it("traduz o horário e rejeita respostas vazias ou encolhidas", () => {
    expect(formatHours("Mo-Fr 08:00-18:00; Su off")).toBe("Seg-Sex 08:00-18:00; Dom fechado");
    expect(() => checkCount("lojas", 0, undefined)).toThrow();
    expect(() => checkCount("lojas", 50, 90)).toThrow(/encolheu/);
    expect(() => checkCount("lojas", 89, 90)).not.toThrow();
  });
});
