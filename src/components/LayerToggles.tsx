import { Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import { POINT_STYLES } from "@/lib/points";
import { cn } from "@/lib/utils";

export type LayerName = "vias" | "estacoes" | "paraciclos";

const LAYERS: { name: LayerName; label: string; color?: string }[] = [
  { name: "vias", label: "Vias" },
  { name: "estacoes", label: "Estações", color: POINT_STYLES.estacoes.color },
  { name: "paraciclos", label: "Paraciclos", color: POINT_STYLES.paraciclos.color },
];

type Props = { hidden: ReadonlySet<LayerName>; onToggle: (layer: LayerName) => void };

export function LayerToggles({ hidden, onToggle }: Props) {
  return (
    <section className="flex shrink-0 flex-col gap-2">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase">Mostrar no mapa</h2>
      <div role="group" aria-label="Camadas do mapa" className="grid grid-cols-3 gap-2">
        {LAYERS.map(({ name, label, color }) => {
          const on = !hidden.has(name);
          return (
            <Button
              key={name}
              variant={on ? "secondary" : "outline"}
              aria-pressed={on}
              size="sm"
              className={cn("gap-1.5 px-1", !on && "opacity-50")}
              onClick={() => onToggle(name)}
            >
              {color ? (
                <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} />
              ) : (
                <Route className="size-3.5" />
              )}
              {label}
            </Button>
          );
        })}
      </div>
    </section>
  );
}
