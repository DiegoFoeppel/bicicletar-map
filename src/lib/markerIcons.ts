import type { Map } from "maplibre-gl";
import type { PointKind } from "@/lib/points";

export type MarkerTheme = "light" | "dark";
/** "grupo" é o marcador agrupado; "osm", o paraciclo do OpenStreetMap. */
export type MarkerVariant = "um" | "grupo" | "osm";

// Neutros: as cores do mapa ficam só para as vias. O desenho diz o que é cada ponto.
export const MARKER_COLORS: Record<MarkerTheme, { fill: string; stroke: string; ink: string }> = {
  dark: { fill: "#27272a", stroke: "#a1a1aa", ink: "#f4f4f5" },
  light: { fill: "#ffffff", stroke: "#52525b", ink: "#27272a" },
};

// Traços dos ícones "bike" e "store" do Lucide (licença ISC), numa grade de 24x24.
// `center` é o meio do desenho, que não coincide com o meio da grade.
const GLYPHS = {
  estacoes: {
    center: [12, 12.5],
    paths: [
      "M12 17.5v-2.672a2 2 0 0 0-.586-1.414l-2.006-2.006a.5.5 0 0 1 .053-.754l3.116-2.337a.5.5 0 0 1 .716.123l1.113 1.67a2 2 0 0 0 1.664.89H17",
    ],
    circles: [[16, 5, 1], [18.5, 17.5, 3.5], [5.5, 17.5, 3.5]],
  },
  lojas: {
    center: [12, 11.5],
    paths: [
      "M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5",
      "M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244",
      "M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05",
    ],
    circles: [],
  },
};

/** Tamanho na tela, em pixels; desenhado em dobro para ficar nítido. */
const SIZE = 34;
const RATIO = 2;

export const iconName = (kind: PointKind, variant: MarkerVariant, theme: MarkerTheme) =>
  `marcador-${kind}-${variant}-${theme}`;

function draw(
  context: CanvasRenderingContext2D,
  kind: PointKind,
  variant: MarkerVariant,
  theme: MarkerTheme,
) {
  const { fill, stroke, ink } = MARKER_COLORS[theme];
  const middle = SIZE / 2;
  const radius = variant === "grupo" ? 13 : kind === "paraciclos" ? 10 : 12;
  const circle = (r: number) => {
    context.beginPath();
    context.arc(middle, middle, r, 0, Math.PI * 2);
  };

  // O anel em volta indica que há mais de um ponto ali.
  if (variant === "grupo") {
    circle(radius + 3);
    context.globalAlpha = 0.45;
    context.strokeStyle = stroke;
    context.lineWidth = 2;
    context.stroke();
    context.globalAlpha = 1;
  }

  circle(radius);
  context.fillStyle = fill;
  context.fill();
  context.strokeStyle = stroke;
  context.lineWidth = 1.5;
  context.setLineDash(variant === "osm" ? [3, 2.5] : []);
  context.stroke();
  context.setLineDash([]);

  if (kind === "paraciclos") {
    context.fillStyle = ink;
    context.font = "bold 12px sans-serif";
    context.textAlign = "center";
    const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } =
      context.measureText("P");
    context.fillText("P", middle, middle + (up - down) / 2);
    return;
  }

  const glyph = GLYPHS[kind];
  const scale = 14 / 24;
  context.translate(middle, middle);
  context.scale(scale, scale);
  context.translate(-glyph.center[0], -glyph.center[1]);
  context.strokeStyle = ink;
  context.lineWidth = 2.2;
  context.lineCap = context.lineJoin = "round";
  for (const path of glyph.paths) context.stroke(new Path2D(path));
  for (const [x, y, r] of glyph.circles) {
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.stroke();
  }
}

/** Registra o marcador no mapa (as imagens somem quando o estilo troca). */
export function addIcon(map: Map, kind: PointKind, variant: MarkerVariant, theme: MarkerTheme) {
  const name = iconName(kind, variant, theme);
  if (map.hasImage(name)) return name;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE * RATIO;
  const context = canvas.getContext("2d");
  if (!context) return name;

  context.scale(RATIO, RATIO);
  draw(context, kind, variant, theme);
  map.addImage(name, context.getImageData(0, 0, canvas.width, canvas.height), {
    pixelRatio: RATIO,
  });
  return name;
}
