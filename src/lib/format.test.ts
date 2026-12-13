import { describe, expect, it } from "vitest";
import type { WayFeature } from "@/data/types";
import { formatDate, formatKm, formatSeparators, wayBounds } from "./format";

describe("format", () => {
  it("escreve valores em pt-BR", () => {
    expect(formatSeparators(["tachao", "balizador", "buffer"])).toBe(
      "Tachões, balizadores e faixa de buffer",
    );
    expect(formatSeparators([])).toBe("");
    expect(formatKm(1.25)).toBe("1,25 km");
    expect(formatDate("2016-09-01")).toBe("01/09/2016");
  });

  it("calcula o retângulo de uma via com várias partes", () => {
    const way = {
      geometry: {
        type: "MultiLineString",
        coordinates: [
          [[-38.5, -3.7], [-38.6, -3.8]],
          [[-38.4, -3.75], [-38.45, -3.72]],
        ],
      },
    } as WayFeature;
    expect(wayBounds(way)).toEqual([
      [-38.6, -3.8],
      [-38.4, -3.7],
    ]);
  });
});
