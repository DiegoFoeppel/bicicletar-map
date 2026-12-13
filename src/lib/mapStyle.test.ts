import { describe, expect, it } from "vitest";
import { labelLayerId } from "./mapStyle";

const road = { id: "rua", type: "line", "source-layer": "transportation" };

describe("labelLayerId", () => {
  it("ignora rótulos que ficam abaixo das ruas", () => {
    const layers = [
      { id: "agua", type: "symbol" },
      road,
      { id: "seta", type: "symbol", "source-layer": "transportation" },
      { id: "fronteira", type: "line" },
      { id: "bairro", type: "symbol" },
    ];
    expect(labelLayerId(layers)).toBe("seta");
  });

  it("devolve undefined quando não há rótulo acima das ruas", () => {
    expect(labelLayerId([{ id: "agua", type: "symbol" }, road])).toBeUndefined();
  });
});
