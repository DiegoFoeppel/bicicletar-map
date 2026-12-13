import { describe, expect, it } from "vitest";
import { buildDatasets, countLayers, serialize, type Sources } from "./build.ts";

const line = { type: "LineString", coordinates: [[-38.5, -3.73], [-38.51, -3.74]] };
const point = { type: "Point", coordinates: [-38.5, -3.73] };

const way = {
  geometry: line,
  properties: {
    name: "Av. A",
    trecho: "",
    protegida: "Sim",
    elementos_de_separacao: "Tachões",
    separacao_agregado: "Tachões",
    ano: 2026,
  },
};

const sources = (): Sources => ({
  ciclovia: [way],
  ciclofaixa: [way],
  ciclorrota: [way],
  estacoes: [{ geometry: point, properties: { id: 1, nome: "A", "vagas atuais": 12, ano: 2026 } }],
  paraciclos: [{ geometry: point, properties: { id: 1, local: "B", tipo: "Paraciclo", ano: 2026 } }],
});

describe("buildDatasets", () => {
  it("junta as três camadas de vias e preenche os metadados", () => {
    const data = buildDatasets(sources(), {}, "2026-12-13");

    expect(data.vias.features.map((f) => f.properties.id)).toEqual([
      "ciclovia-1",
      "ciclofaixa-1",
      "ciclorrota-1",
    ]);
    expect(data.estacoes.meta).toMatchObject({ downloadedAt: "2026-12-13", dataYear: 2026 });
    expect(countLayers(data)).toEqual({
      ciclovia: 1,
      ciclofaixa: 1,
      ciclorrota: 1,
      estacoes: 1,
      paraciclos: 1,
    });
    expect(JSON.parse(serialize(data.vias))).toEqual(data.vias);
  });

  it("falha com camada vazia, campo renomeado ou queda grande", () => {
    expect(() => buildDatasets({ ...sources(), estacoes: [] }, {}, "d")).toThrow("vazia");

    const renamed = { geometry: point, properties: { id: 1, name: "A" } };
    expect(() => buildDatasets({ ...sources(), estacoes: [renamed] }, {}, "d")).toThrow(
      "sem os campos: nome, vagas atuais",
    );

    expect(() => buildDatasets(sources(), { paraciclos: 10 }, "d")).toThrow("encolheu");
  });

  it("falha com ID repetido", () => {
    const twice = sources();
    twice.estacoes = [...twice.estacoes, ...twice.estacoes];
    expect(() => buildDatasets(twice, {}, "d")).toThrow("repetidos");
  });
});
