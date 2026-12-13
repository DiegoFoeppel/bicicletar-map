import type { ProtectionStyle } from "@/lib/ways";

/** Amostra da linha como aparece no mapa (cor, espessura e traço). */
export function LineSample({ color, width, dash }: ProtectionStyle) {
  return (
    <svg width="32" height="8" aria-hidden="true" className="shrink-0">
      <line
        x1="2"
        y1="4"
        x2="30"
        y2="4"
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dash?.map((n) => n * width).join(" ")}
        strokeLinecap={dash && dash[0] >= 1 ? "butt" : "round"}
      />
    </svg>
  );
}
