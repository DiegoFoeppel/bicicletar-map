import { describe, expect, it } from "vitest";
import { normalizeParking, normalizeStation } from "./points.ts";

const geometry = { type: "MultiPoint", coordinates: [[-38.510288, -3.732311]] };

describe("normalizeStation", () => {
  it("normaliza os campos da estação", () => {
    const station = normalizeStation({
      geometry,
      properties: {
        id: 1,
        nome: "Praca Luiza Tavora ",
        bairro: "Aldeota",
        regional: "SR 2",
        "data inauguraÇÃo": "2014-12-15T00:00:00Z",
        "vagas atuais": 20,
        tipo: "MINIBICICLETAR",
        patrocinador: "Sertel",
      },
    });

    expect(station.geometry).toEqual({ type: "Point", coordinates: [-38.510288, -3.732311] });
    expect(station.properties).toMatchObject({
      id: "estacao-1",
      name: "Praca Luiza Tavora",
      docks: 20,
      openedOn: "2014-12-15",
      mini: true,
    });
  });
});

describe("normalizeParking", () => {
  it("separa paraciclo de bicicletário", () => {
    const locker = normalizeParking({
      geometry,
      properties: {
        id: 7,
        local: "Terminal",
        tipo: "Bicicletário",
        "horário de funcionamento": "04h - 23h",
        "número de vagas em bicletário": "40",
        "quantidade de paraciclos": null,
      },
    });
    const rack = normalizeParking({
      geometry,
      properties: { id: 8, tipo: "Paraciclo", "horário de funcionamento": "Não se aplica" },
    });

    expect(locker.properties).toMatchObject({
      type: "bicicletario",
      lockerSpots: 40,
      hours: "04h - 23h",
      racks: null,
    });
    expect(rack.properties).toMatchObject({ type: "paraciclo", hours: null });
  });

  it("recusa MultiPoint com mais de um ponto", () => {
    const two = { type: "MultiPoint", coordinates: [[-38.5, -3.7], [-38.5, -3.8]] };
    expect(() => normalizeParking({ geometry: two, properties: { id: 9 } })).toThrow("geometria");
  });
});
