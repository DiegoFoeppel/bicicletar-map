import { afterEach, describe, expect, it, vi } from "vitest";
import { loadWays } from "./load";

const respond = (body: unknown, status = 200) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify(body), { status })),
  );

describe("loadWays", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("devolve o conjunto válido", async () => {
    respond({ meta: { dataYear: 2026 }, features: [{}] });
    await expect(loadWays()).resolves.toMatchObject({ meta: { dataYear: 2026 } });
  });

  it("falha com erro HTTP ou conteúdo inválido", async () => {
    respond({}, 404);
    await expect(loadWays()).rejects.toThrow("HTTP 404");
    respond({ features: [] });
    await expect(loadWays()).rejects.toThrow("inválido");
  });
});
