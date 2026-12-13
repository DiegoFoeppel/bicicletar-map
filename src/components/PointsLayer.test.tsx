import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PointsLayer } from "./PointsLayer";

const handlers: ((event: unknown) => void)[] = [];
const layers = new Set<string>();
const hits: Record<string, unknown> = {};
const easeTo = vi.fn();
const fakeMap = {
  addSource: vi.fn(),
  getSource: () => ({ setData: vi.fn(), getClusterExpansionZoom: async () => 15 }),
  removeSource: vi.fn(),
  addLayer: (layer: { id: string }) => layers.add(layer.id),
  getLayer: (id: string) => layers.has(id),
  removeLayer: (id: string) => layers.delete(id),
  setFilter: vi.fn(),
  queryRenderedFeatures: (_: unknown, { layers: ids }: { layers: string[] }) =>
    ids.flatMap((id) => (hits[id] ? [hits[id]] : [])),
  on: (_: string, handler: (event: unknown) => void) => handlers.push(handler),
  off: vi.fn(),
  easeTo,
};

vi.mock("@/components/ui/map", () => ({ useMap: () => ({ map: fakeMap, isLoaded: true }) }));

const data = { type: "FeatureCollection" as const, features: [] };
const click = () => handlers.at(-1)?.({ point: { x: 1, y: 1 } });

describe("PointsLayer", () => {
  beforeEach(() => {
    for (const key of Object.keys(hits)) delete hits[key];
  });

  it("seleciona o marcador, respeita a camada de cima e limpa ao desmontar", () => {
    const onSelect = vi.fn();
    layers.add("estacoes-point");
    const view = render(
      <PointsLayer
        kind="paraciclos"
        data={data}
        selectedId={null}
        onSelect={onSelect}
        above={["estacoes-point"]}
      />,
    );

    hits["paraciclos-point"] = { properties: { id: "paraciclo-1" } };
    click();
    expect(onSelect).toHaveBeenCalledWith("paraciclo-1");

    onSelect.mockClear();
    hits["estacoes-point"] = { properties: { id: "estacao-1" } };
    click();
    expect(onSelect).not.toHaveBeenCalled();

    view.unmount();
    expect([...layers]).toEqual(["estacoes-point"]);
  });

  it("aproxima o mapa ao clicar num grupo", async () => {
    const onSelect = vi.fn();
    render(<PointsLayer kind="estacoes" data={data} selectedId={null} onSelect={onSelect} />);

    hits["estacoes-cluster"] = {
      properties: { cluster_id: 3 },
      geometry: { type: "Point", coordinates: [-38.5, -3.7] },
    };
    click();

    await vi.waitFor(() => expect(easeTo).toHaveBeenCalledWith({ center: [-38.5, -3.7], zoom: 15 }));
    expect(onSelect).not.toHaveBeenCalled();
  });
});
