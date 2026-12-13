type StyleLayer = { id: string; type: string; "source-layer"?: string };

/**
 * Camada antes da qual desenhar as vias: o primeiro rótulo depois das ruas do mapa base.
 * Não basta o primeiro rótulo do estilo: no tema escuro há um (água) abaixo das ruas.
 */
export function labelLayerId(layers: StyleLayer[]): string | undefined {
  const lastRoad = layers.findLastIndex(
    (layer) => layer["source-layer"] === "transportation" && layer.type !== "symbol",
  );
  return layers.slice(lastRoad + 1).find((layer) => layer.type === "symbol")?.id;
}
