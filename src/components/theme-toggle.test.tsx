import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";

describe("ThemeToggle", () => {
  beforeEach(() => localStorage.clear());

  it("alterna entre os temas e guarda a escolha", () => {
    render(
      <ThemeProvider defaultTheme="dark" storageKey="tema">
        <ThemeToggle />
      </ThemeProvider>,
    );
    const button = screen.getByRole("button", { name: "Alternar tema" });

    fireEvent.click(button);
    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(localStorage.getItem("tema")).toBe("light");

    fireEvent.click(button);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});
