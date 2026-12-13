import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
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
vi.mock("@/components/WaysLayer", () => ({ WaysLayer: () => null }));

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
  features: [{ type: "Feature", properties: { id: "ciclovia-1" }, geometry: null }],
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

  it("mostra o erro quando os dados não carregam", async () => {
    renderView(() => new Response("", { status: 500 }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeTruthy();
  });
});
