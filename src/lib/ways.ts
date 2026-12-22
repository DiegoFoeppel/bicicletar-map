import type { ProtectionClass, WayKind } from "@/data/types";

export type ProtectionStyle = {
  label: string;
  description: string;
  color: string;
  width: number;
  /** Traço em múltiplos da largura; a classe não depende só da cor. */
  dash?: [number, number];
};

/** Da mais protegida para a menos protegida. */
export const PROTECTION_STYLES: Record<ProtectionClass, ProtectionStyle> = {
  separada: {
    label: "Separada fisicamente",
    description: "Ciclovia",
    color: "#009e73",
    width: 4.5,
  },
  reforcada: {
    label: "Reforçada",
    description: "Ciclofaixa com balizador, buffer ou similar",
    color: "#2b8cff",
    width: 3.5,
  },
  tachao: {
    label: "Só tachão",
    description: "Ciclofaixa delimitada apenas por tachões",
    color: "#e69f00",
    width: 3,
    dash: [3, 1],
  },
  pintada: {
    label: "Pintada",
    description: "Ciclofaixa só com pintura ou buffer",
    color: "#d55e00",
    width: 3,
    dash: [1.5, 1.5],
  },
  compartilhada: {
    label: "Compartilhada",
    description: "Ciclorrota: divide a rua com os carros",
    color: "#cc79a7",
    width: 4,
    dash: [0.1, 1.8],
  },
  "sem-informacao": {
    label: "Sem informação",
    description: "A fonte não informa a separação",
    color: "#8a8a8a",
    width: 3,
    dash: [1, 1],
  },
};

export const PROTECTION_ORDER = Object.keys(PROTECTION_STYLES) as ProtectionClass[];

export const KIND_LABELS: Record<WayKind, string> = {
  ciclovia: "Ciclovia",
  ciclofaixa: "Ciclofaixa",
  ciclorrota: "Ciclorrota",
};

export const KIND_ORDER = Object.keys(KIND_LABELS) as WayKind[];

const GREEN = PROTECTION_STYLES.separada.color;

/**
 * Visão simples, a de abertura: uma cor só, e o tipo da via muda a espessura e o traço.
 * O nível de proteção, com uma cor por classe, fica a um toque.
 */
export const KIND_STYLES: Record<WayKind, Pick<ProtectionStyle, "color" | "width" | "dash">> = {
  ciclovia: { color: GREEN, width: 4.5 },
  ciclofaixa: { color: GREEN, width: 2 },
  ciclorrota: { color: GREEN, width: 3.5, dash: [0.1, 1.8] },
};

export function wayStyle(protection: ProtectionClass, detailed: boolean) {
  if (detailed) return PROTECTION_STYLES[protection];
  if (protection === "separada") return KIND_STYLES.ciclovia;
  return KIND_STYLES[protection === "compartilhada" ? "ciclorrota" : "ciclofaixa"];
}
