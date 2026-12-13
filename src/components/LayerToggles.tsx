import { Button } from "@/components/ui/button";
import { POINT_STYLES } from "@/lib/points";

export type LayerName = "vias" | "estacoes" | "paraciclos";

const LAYERS: { name: LayerName; label: string; color?: string }[] = [
  { name: "vias", label: "Vias" },
  { name: "estacoes", label: "Estações", color: POINT_STYLES.estacoes.color },
  { name: "paraciclos", label: "Paraciclos", color: POINT_STYLES.paraciclos.color },
];

type Props = { hidden: ReadonlySet<LayerName>; onToggle: (layer: LayerName) => void };

export function LayerToggles({ hidden, onToggle }: Props) {
  return (
    <div role="group" aria-label="Camadas do mapa" className="flex flex-wrap gap-2">
      {LAYERS.map(({ name, label, color }) => {
        const on = !hidden.has(name);
        return (
          <Button
            key={name}
            size="sm"
            variant={on ? "secondary" : "outline"}
            aria-pressed={on}
            className={on ? undefined : "opacity-50"}
            onClick={() => onToggle(name)}
          >
            {color && (
              <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} />
            )}
            {label}
          </Button>
        );
      })}
    </div>
  );
}
