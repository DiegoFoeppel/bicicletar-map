/** Formato mínimo do GeoJSON vindo do Fortaleza em Mapas. */
export type SourceFeature = {
  geometry: { type: string; coordinates: unknown } | null;
  properties: Record<string, unknown>;
};
