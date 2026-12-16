import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AboutDialog } from "./AboutDialog";

describe("AboutDialog", () => {
  it("mostra o aviso de independência, a fonte e a data", () => {
    render(
      <AboutDialog
        meta={{ source: "Fonte: teste.", dataYear: 2026, downloadedAt: "2026-12-13" }}
      />,
    );
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Sobre e fontes" }));

    const dialog = screen.getByRole("dialog");
    expect(dialog.textContent).toContain("Projeto independente");
    expect(dialog.textContent).toContain("Fonte: teste. Dados de 2026, baixados em 13/12/2026.");
    expect(screen.getAllByRole("link", { name: "OpenStreetMap" })).toHaveLength(2);
  });
});
