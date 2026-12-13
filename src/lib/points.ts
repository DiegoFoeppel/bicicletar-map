export type PointKind = "estacoes" | "paraciclos";

/** Cor e letra: o marcador não depende só da cor. */
export const POINT_STYLES: Record<PointKind, { label: string; letter: string; color: string }> = {
  estacoes: { label: "Estações", letter: "B", color: "#7c3aed" },
  paraciclos: { label: "Paraciclos", letter: "P", color: "#475569" },
};

/** Camadas clicáveis de cada tipo (marcador e agrupamento). */
export const pointLayerIds = (kind: PointKind) => [`${kind}-point`, `${kind}-cluster`];
