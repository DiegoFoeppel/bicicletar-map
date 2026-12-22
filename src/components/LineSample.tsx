import type { ProtectionStyle } from "@/lib/ways";

/** Amostra da linha como aparece no mapa (cor, espessura e traço). */
export function LineSample({ color, width, dash }: Pick<ProtectionStyle, "color" | "width" | "dash">) {
  return (
    <svg width="32" height="8" aria-hidden="true" className="size-auto shrink-0">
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
