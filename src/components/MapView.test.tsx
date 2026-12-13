import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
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

describe("MapView", () => {
  it("abre o mapa em Fortaleza com o botão de tema", () => {
    render(<MapView />);

    expect(screen.getByTestId("map").dataset.center).toBe(FORTALEZA.center.join(","));
    expect(screen.getByRole("button", { name: "Alternar tema" })).toBeTruthy();
  });
});
