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
vi.mock("@/components/PointsLayer", () => ({
  PointsLayer: ({ kind, onSelect }: { kind: string; onSelect: (id: string) => void }) => (
    <button onClick={() => onSelect({ estacoes: "estacao-1", lojas: "loja-1" }[kind] ?? "paraciclo-1")}>
      marcador de {kind}
    </button>
  ),
}));
vi.mock("@/components/SelectionCamera", () => ({ SelectionCamera: () => null }));

const pointSet = (properties: object) => ({
  meta: dataset.meta,
  features: [{ type: "Feature", geometry: { type: "Point", coordinates: [-38.5, -3.73] }, properties }],
});

const osm = { url: "https://www.openstreetmap.org/node/9", editedOn: "2026-03-04" };

const respondByFile = (url: string) => {
  if (url.endsWith("estacoes.json")) {
    const station = { id: "estacao-1", name: "Praça Beta", district: "Aldeota", region: "SR 2", docks: 12, openedOn: null, sponsor: null };
    return new Response(JSON.stringify(pointSet(station)));
  }
  if (url.endsWith("lojas.json")) {
    const shop = { id: "loja-1", name: "Bike Delta", address: "Rua A, 10", district: "Centro", phone: null, website: null, hours: null, repairs: true, osm };
    return new Response(JSON.stringify(pointSet(shop)));
  }
  if (url.endsWith("paraciclos-osm.json")) {
    const rack = { id: "osm-node-9", name: "Paraciclo Ômega", type: "paraciclo", racks: null, lockerSpots: null, hours: null, spots: 8, customersOnly: true, osm };
    return new Response(JSON.stringify(pointSet(rack)));
  }
  if (url.endsWith("paraciclos.json")) {
    const rack = { id: "paraciclo-1", name: "Mercado Gama", type: "paraciclo", racks: 3, lockerSpots: null, hours: null };
    return new Response(JSON.stringify(pointSet(rack)));
  }
  return new Response(JSON.stringify(dataset));
};

const renderView = (response: (url: string) => Response) => {
  vi.stubGlobal("fetch", vi.fn(async (url: string) => response(url)));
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
      geometry: { type: "LineString", coordinates: [[-38.5, -3.73], [-38.51, -3.74]] },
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
    expect(await screen.findByRole("group", { name: "Tipo de via" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sobre e fontes" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Alternar tema" })).toBeTruthy();
  });

  it("abre os detalhes da via clicada e volta para os filtros", async () => {
    renderView(() => new Response(JSON.stringify(dataset)));
    await screen.findByRole("group", { name: "Tipo de via" });

    fireEvent.click(screen.getByRole("button", { name: "via no mapa" }));
    expect(screen.getByRole("heading", { name: "Av. Alfa" })).toBeTruthy();
    expect(screen.getByText("0,4 km")).toBeTruthy();
    expect(screen.getByText("01/09/2016")).toBeTruthy();
    expect(screen.queryByText("Posição na via")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.getByRole("group", { name: "Tipo de via" })).toBeTruthy();
  });

  it("abre a ficha da estação e vai até o paraciclo próximo", async () => {
    renderView(respondByFile);

    fireEvent.click(await screen.findByRole("button", { name: "marcador de estacoes" }));
    expect(screen.getByRole("heading", { name: "Praça Beta" })).toBeTruthy();
    expect(screen.getByText("Vagas cadastradas")).toBeTruthy();
    // o mesmo rodapé vale para todas as telas
    // a fonte dos dados não se repete no rodapé: fica em "Sobre e fontes"
    expect(screen.getByRole("contentinfo").textContent).not.toContain("Fonte: teste");
    expect(screen.getByRole("button", { name: "Sobre e fontes" })).toBeTruthy();

    fireEvent.click(await screen.findByRole("button", { name: /Mercado Gama/ }));
    expect(screen.getByRole("heading", { name: "Mercado Gama" })).toBeTruthy();
    expect(screen.queryByText("Funcionamento")).toBeNull();
  });

  it("busca por bairro, reativa a camada escondida e abre o resultado", async () => {
    renderView(respondByFile);
    await screen.findByRole("button", { name: "marcador de estacoes" });
    fireEvent.click(screen.getByRole("button", { name: "Estações" }));

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "aldeota" } });
    fireEvent.click(screen.getByRole("button", { name: /Praça Beta/ }));

    expect(screen.getByRole("heading", { name: "Praça Beta" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "marcador de estacoes" })).toBeTruthy();
  });

  it("mostra a origem dos dados do OpenStreetMap em lojas e paraciclos", async () => {
    renderView(respondByFile);

    await screen.findByRole("button", { name: "marcador de estacoes" });
    fireEvent.click(screen.getByRole("button", { name: "Lojas e oficinas" }));
    fireEvent.click(await screen.findByRole("button", { name: "marcador de lojas" }));
    expect(screen.getByRole("heading", { name: "Bike Delta" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ver ou corrigir" })).toBeTruthy();
    expect(screen.getByRole("contentinfo").textContent).toContain("© colaboradores do OpenStreetMap");
    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));

    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "omega" } });
    fireEvent.click(screen.getByRole("button", { name: /Paraciclo Ômega/ }));
    expect(screen.getByText("Só para clientes")).toBeTruthy();
    expect(screen.getByText(/voluntários do OpenStreetMap/)).toBeTruthy();
  });

  it("abre só com vias e estações", async () => {
    renderView(respondByFile);

    expect(await screen.findByRole("button", { name: "marcador de estacoes" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "marcador de lojas" })).toBeNull();
    expect(screen.queryByRole("button", { name: "marcador de paraciclos" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Paraciclos" }));
    expect(await screen.findByRole("button", { name: "marcador de paraciclos" })).toBeTruthy();
  });

  it("liga e desliga camadas", async () => {
    renderView(respondByFile);
    await screen.findByRole("button", { name: "marcador de estacoes" });

    fireEvent.click(screen.getByRole("button", { name: "Estações" }));
    expect(screen.queryByRole("button", { name: "marcador de estacoes" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Vias" }));
    expect(screen.queryByRole("group", { name: "Tipo de via" })).toBeNull();
  });

  it("mostra o erro quando os dados não carregam", async () => {
    renderView(() => new Response("", { status: 500 }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeTruthy();
  });
});
