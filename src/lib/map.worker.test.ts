import { describe, expect, it } from "vitest";
import source from "../components/ui/map.tsx?raw";

// O mapcn original baixa o worker de unpkg.com; o app precisa usar o arquivo local.
describe("worker do MapLibre", () => {
  it("não depende de um CDN externo", () => {
    expect(source).not.toContain("https://unpkg.com");
    expect(source).toContain("maplibre-gl-worker.mjs?worker&url");
  });
});
