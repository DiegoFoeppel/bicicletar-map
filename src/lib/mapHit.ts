import type { Map, PointLike } from "maplibre-gl";

/** Folga em pixels em volta do toque, para acertar alvos pequenos com o dedo. */
const TOLERANCE = 6;

/** Primeira feature das camadas (que existirem) perto do ponto tocado. */
export function featureNear(map: Map, point: { x: number; y: number }, layers: string[]) {
  const existing = layers.filter((id) => map.getLayer(id));
  if (existing.length === 0) return undefined;
  const box: [PointLike, PointLike] = [
    [point.x - TOLERANCE, point.y - TOLERANCE],
    [point.x + TOLERANCE, point.y + TOLERANCE],
  ];
  return map.queryRenderedFeatures(box, { layers: existing })[0];
}
