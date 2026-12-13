import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MapView } from "@/components/MapView";
import { FORTALEZA } from "@/data/city";

// jsdom não tem WebGL: o mapa real é verificado no navegador.
vi.mock("@/components/ui/map", () => ({
  Map: ({ center, children }: { center: number[]; children: React.ReactNode }) => (
    <div data-testid="map" data-center={center.join(",")}>
      {children}
    </div>
  ),
  MapControls: () => null,
}));
vi.mock("@/components/WaysLayer", () => ({
  WaysLayer: ({ onSelect }: { onSelect: (id: string) => void }) => (
    <button onClick={() => onSelect("ciclovia-1")}>via no mapa</button>
  ),
}));
vi.mock("@/components/PointsLayer", () => ({ PointsLayer: () => null }));
vi.mock("@/components/WayCamera", () => ({ WayCamera: () => null }));

const renderView = (response: () => Response) => {
  vi.stubGlobal("fetch", vi.fn(async () => response()));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MapView />
    </QueryClientProvider>,
  );
};

const dataset = {
  meta: { source: "Fonte: teste", dataYear: 2026, downloadedAt: "2026-12-13" },
  features: [
    {
      type: "Feature",
      geometry: null,
      properties: {
        id: "ciclovia-1",
        kind: "ciclovia",
        protection: "separada",
        name: "Av. Alfa",
        stretch: "Entre A e B",
        position: null,
        direction: "bidirecional",
        pavement: ["asfalto"],
        separators: ["canteiro"],
        lengthKm: 0.4,
        openedOn: "2016-09-01",
        districts: ["Centro"],
        refYear: null,
      },
    },
  ],
};

describe("MapView", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("abre o mapa em Fortaleza com legenda, fonte e ano", async () => {
    renderView(() => new Response(JSON.stringify(dataset)));

    expect(screen.getByTestId("map").dataset.center).toBe(FORTALEZA.center.join(","));
    expect(await screen.findByText(/Dados de 2026\. Fonte: teste/)).toBeTruthy();
    expect(screen.getByRole("group", { name: "Proteção" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Alternar tema" })).toBeTruthy();
  });

  it("abre os detalhes da via clicada e volta para os filtros", async () => {
    renderView(() => new Response(JSON.stringify(dataset)));
    await screen.findByRole("group", { name: "Proteção" });

    fireEvent.click(screen.getByRole("button", { name: "via no mapa" }));
    expect(screen.getByRole("heading", { name: "Av. Alfa" })).toBeTruthy();
    expect(screen.getByText("0,4 km")).toBeTruthy();
    expect(screen.getByText("01/09/2016")).toBeTruthy();
    expect(screen.queryByText("Posição na via")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.getByRole("group", { name: "Proteção" })).toBeTruthy();
  });

  it("mostra o erro quando os dados não carregam", async () => {
    renderView(() => new Response("", { status: 500 }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeTruthy();
  });
});
