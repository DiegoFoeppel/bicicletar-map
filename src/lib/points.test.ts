import { describe, expect, it } from "vitest";
import type { Feature, Point } from "geojson";
import { distanceMeters } from "./geo";
import { nearby } from "./points";

const at = (lon: number, lat: number): Feature<Point> => ({
  type: "Feature",
  geometry: { type: "Point", coordinates: [lon, lat] },
  properties: {},
});

describe("nearby", () => {
  it("mede a distância em metros", () => {
    expect(distanceMeters([-38.5, -3.73], [-38.5, -3.731])).toBeCloseTo(111, 0);
  });

  it("filtra pelo raio, ordena por distância e limita", () => {
    const far = at(-38.5, -3.74);
    const near = at(-38.5, -3.7301);
    const nearer = at(-38.5, -3.73005);
    const found = nearby([-38.5, -3.73], [far, near, nearer]);

    expect(found.map((f) => f.feature)).toEqual([nearer, near]);
    expect(nearby([-38.5, -3.73], [near, nearer], 150, 1)).toHaveLength(1);
  });
});
