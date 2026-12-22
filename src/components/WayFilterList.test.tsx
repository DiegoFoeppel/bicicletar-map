import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import type { WayFeature } from "@/data/types";
import { isVisible, NO_FILTERS } from "@/lib/filters";
import { WayFilterList } from "./WayFilterList";

const way = (kind: string, protection: string) =>
  ({ properties: { kind, protection } }) as WayFeature;
const ways = [way("ciclovia", "separada"), way("ciclofaixa", "tachao")];

function Harness() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [detailed, setDetailed] = useState(false);
  const visible = ways.filter((w) => isVisible(w, filters)).map((w) => w.properties.kind);
  return (
    <>
      <output>{visible.join(",")}</output>
      <WayFilterList
        ways={ways}
        filters={filters}
        onChange={setFilters}
        detailed={detailed}
        onDetailedChange={setDetailed}
      />
    </>
  );
}

describe("WayFilterList", () => {
  it("esconde por tipo e por classe e volta a mostrar tudo", () => {
    render(<Harness />);
    const output = screen.getByRole("status");

    fireEvent.click(screen.getByRole("button", { name: "Ciclovia" }));
    expect(output.textContent).toBe("ciclofaixa");

    fireEvent.click(screen.getByRole("button", { name: "Ver nível de proteção" }));
    fireEvent.click(screen.getByRole("button", { name: /Só tachão/ }));
    expect(output.textContent).toBe("");

    fireEvent.click(screen.getByRole("button", { name: "Mostrar tudo" }));
    expect(output.textContent).toBe("ciclovia,ciclofaixa");

    // voltar à visão simples não deixa um filtro de proteção escondido
    fireEvent.click(screen.getByRole("button", { name: /Só tachão/ }));
    fireEvent.click(screen.getByRole("button", { name: "Voltar à visão simples" }));
    expect(output.textContent).toBe("ciclovia,ciclofaixa");
  });
});
