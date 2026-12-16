import type { Feature, Point } from "geojson";
import { distanceMeters } from "@/lib/geo";

export type PointKind = "estacoes" | "lojas" | "paraciclos";

/** Cor e letra: o marcador não depende só da cor. */
export const POINT_STYLES: Record<PointKind, { label: string; letter: string; color: string }> = {
  estacoes: { label: "Estações", letter: "B", color: "#7c3aed" },
  lojas: { label: "Lojas", letter: "L", color: "#b91c1c" },
  paraciclos: { label: "Paraciclos", letter: "P", color: "#475569" },
};

/** Camadas clicáveis de cada tipo (marcador e agrupamento). */
export const pointLayerIds = (kind: PointKind) => [`${kind}-point`, `${kind}-cluster`];

/** Itens a até `radius` metros do ponto, do mais perto para o mais longe. */
export function nearby<F extends Feature<Point>>(
  origin: number[],
  features: F[],
  radius = 150,
  limit = 5,
): { feature: F; meters: number }[] {
  return features
    .map((feature) => ({
      feature,
      meters: Math.round(distanceMeters(origin, feature.geometry.coordinates)),
    }))
    .filter(({ meters }) => meters <= radius)
    .sort((a, b) => a.meters - b.meters)
    .slice(0, limit);
}
