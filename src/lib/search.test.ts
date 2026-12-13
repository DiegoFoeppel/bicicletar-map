import { describe, expect, it } from "vitest";
import type { ParkingFeature, StationFeature, WayFeature } from "@/data/types";
import { buildIndex, search } from "./search";

const index = buildIndex(
  [{ properties: { id: "ciclovia-1", name: "Av. José Bastos", stretch: null, districts: ["Benfica"] } } as WayFeature],
  [{ properties: { id: "estacao-1", name: "Praça da Gentilândia", district: "Benfica" } } as StationFeature],
  [{ properties: { id: "paraciclo-1", name: "Mercado São Sebastião" } } as ParkingFeature],
);
const ids = (query: string, limit?: number) => search(index, query, limit).map((r) => r.id);

describe("search", () => {
  it("ignora acentos e caixa e procura também no bairro", () => {
    expect(ids("sao sebastiao")).toEqual(["paraciclo-1"]);
    expect(ids("BENFICA")).toEqual(["estacao-1", "ciclovia-1"]);
    expect(ids("bastos jose")).toEqual(["ciclovia-1"]);
  });

  it("não devolve nada para busca vazia ou sem resultado", () => {
    expect(ids("  ")).toEqual([]);
    expect(ids("xyz")).toEqual([]);
  });

  it("limita por camada", () => {
    const many = [...index, ...index];
    expect(search(many, "benfica", 1)).toHaveLength(2);
  });
});
