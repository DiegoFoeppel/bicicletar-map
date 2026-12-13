import { describe, expect, it } from "vitest";
import type { SourceFeature } from "./source.ts";
import { classify, normalizeWay, parseDirection, parsePavement, parseSeparators } from "./ways.ts";

const feature = (properties: Record<string, unknown>): SourceFeature => ({
  geometry: {
    type: "LineString",
    coordinates: [
      [-38.5, -3.73],
      [-38.501234567, -3.74],
    ],
  },
  properties,
});

describe("parseSeparators", () => {
  it("junta os dois campos e tolera grafias diferentes", () => {
    expect(
      parseSeparators({
        elementos_de_separacao: "Buffer, balizadores e tachões",
        separacao_agregado: "Buffer",
      }),
    ).toEqual(["tachao", "balizador", "buffer"]);
    expect(parseSeparators({ separacao_agregado: "tachão. balizador" })).toEqual([
      "tachao",
      "balizador",
    ]);
  });

  it('trata "-", vazio e só estacionamento como sem separador', () => {
    expect(parseSeparators({ separacao_agregado: "-", elementos_de_separacao: "" })).toEqual([]);
    expect(parseSeparators({ elementos_de_separacao: "estacionamento" })).toEqual([]);
  });
});

describe("classify", () => {
  it("usa a camada para ciclovia e ciclorrota", () => {
    expect(classify("ciclovia", [])).toBe("separada");
    expect(classify("ciclorrota", [])).toBe("compartilhada");
  });

  it("vale o elemento mais protetor na ciclofaixa", () => {
    expect(classify("ciclofaixa", ["buffer", "tachao"])).toBe("reforcada");
    expect(classify("ciclofaixa", ["tachao", "balizador"])).toBe("reforcada");
    expect(classify("ciclofaixa", ["balizador"])).toBe("reforcada");
    expect(classify("ciclofaixa", ["tachao"])).toBe("tachao");
    expect(classify("ciclofaixa", ["tachao", "pintura"])).toBe("tachao");
    expect(classify("ciclofaixa", ["buffer"])).toBe("pintada");
    expect(classify("ciclofaixa", ["pintura"])).toBe("pintada");
    expect(classify("ciclofaixa", [])).toBe("sem-informacao");
  });
});

describe("campos de texto", () => {
  it("normaliza o sentido", () => {
    expect(parseDirection("BGidirecional")).toBe("bidirecional");
    expect(parseDirection("unidirecional")).toBe("unidirecional");
    expect(parseDirection("Unidirecional (uma em cada lado)")).toBe("unidirecional-bilateral");
    expect(parseDirection("uni em ambos os lados ")).toBe("unidirecional-bilateral");
    expect(parseDirection("-")).toBeNull();
  });

  it("normaliza o pavimento", () => {
    expect(parsePavement("Piso Intertravado")).toEqual(["intertravado"]);
    expect(parsePavement("Asfalto e concreto")).toEqual(["asfalto", "concreto"]);
    expect(parsePavement("")).toEqual([]);
  });
});

describe("normalizeWay", () => {
  it("monta a via com nomes de campo próprios", () => {
    const way = normalizeWay(
      feature({
        name: " Av.  Alfa ",
        extenssao_km: "0,4",
        data_de_implantacao: "01/09/2016",
        anoref: "202",
        bairros: "Centro, Aldeota",
      }),
      "ciclovia",
      0,
    );

    expect(way.properties).toMatchObject({
      id: "ciclovia-1",
      name: "Av. Alfa",
      protection: "separada",
      lengthKm: 0.4,
      openedOn: "2016-09-01",
      refYear: null,
      districts: ["Centro", "Aldeota"],
    });
    expect(way.geometry.coordinates[1]).toEqual([-38.501235, -3.74]);
  });

  it("recusa geometria ausente ou fora de Fortaleza", () => {
    expect(() => normalizeWay({ geometry: null, properties: {} }, "ciclovia", 0)).toThrow(
      "geometria",
    );
    const utm = {
      geometry: { type: "LineString", coordinates: [[554533, 9573875], [554600, 9573900]] },
      properties: {},
    };
    expect(() => normalizeWay(utm, "ciclovia", 0)).toThrow("fora de Fortaleza");
  });
});
