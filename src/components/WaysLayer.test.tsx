import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WaysLayer } from "./WaysLayer";

const handlers: Record<string, (event: unknown) => void> = {};
const layers = new Set<string>();
const fakeMap = {
  getStyle: () => ({ layers: [] }),
  addSource: vi.fn(),
  getSource: vi.fn(),
  removeSource: vi.fn(),
  addLayer: (layer: { id: string }) => layers.add(layer.id),
  getLayer: (id: string) => layers.has(id),
  removeLayer: (id: string) => layers.delete(id),
  setFilter: vi.fn(),
  queryRenderedFeatures: vi.fn(),
  on: (name: string, handler: (event: unknown) => void) => (handlers[name] = handler),
  off: vi.fn(),
  getCanvas: () => document.createElement("canvas"),
};

vi.mock("@/components/ui/map", () => ({
  useMap: () => ({ map: fakeMap, isLoaded: true }),
}));

const data = { type: "FeatureCollection" as const, features: [] };

describe("WaysLayer", () => {
  it("cria as camadas, informa o clique e limpa ao desmontar", () => {
    const onSelect = vi.fn();
    const view = render(<WaysLayer data={data} selectedId={null} onSelect={onSelect} />);
    expect(layers).toContain("ways-separada");
    expect(layers).toContain("ways-hit");

    fakeMap.queryRenderedFeatures.mockReturnValueOnce([{ properties: { id: "ciclovia-1" } }]);
    handlers.click({ point: { x: 10, y: 10 } });
    expect(onSelect).toHaveBeenLastCalledWith("ciclovia-1");

    fakeMap.queryRenderedFeatures.mockReturnValueOnce([]);
    handlers.click({ point: { x: 0, y: 0 } });
    expect(onSelect).toHaveBeenLastCalledWith(null);

    view.unmount();
    expect(layers.size).toBe(0);
  });
});
