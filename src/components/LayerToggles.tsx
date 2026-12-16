import { Bike, Route, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type LayerName = "vias" | "estacoes" | "lojas" | "paraciclos";

const LAYERS: { name: LayerName; label: string }[] = [
  { name: "vias", label: "Vias" },
  { name: "estacoes", label: "Estações" },
  { name: "lojas", label: "Lojas e oficinas" },
  { name: "paraciclos", label: "Paraciclos" },
];

// As mesmas cores neutras dos marcadores do mapa (lib/markerIcons.ts).
const BADGE =
  "flex shrink-0 items-center justify-center rounded-full border border-zinc-600 bg-white text-zinc-800 dark:border-zinc-400 dark:bg-zinc-800 dark:text-zinc-100";

/** Miniatura do marcador: o botão também serve de legenda. */
function Marker({ name }: { name: LayerName }) {
  if (name === "vias") return <Route className="size-3.5" />;
  return (
    <span aria-hidden="true" className={cn(BADGE, "size-4.5 text-[10px] font-bold")}>
      {name === "estacoes" ? (
        <Bike className="size-3" />
      ) : name === "lojas" ? (
        <Store className="size-3" />
      ) : (
        "P"
      )}
    </span>
  );
}

type Props = { hidden: ReadonlySet<LayerName>; onToggle: (layer: LayerName) => void };

export function LayerToggles({ hidden, onToggle }: Props) {
  return (
    <section className="flex shrink-0 flex-col gap-2">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase">Mostrar no mapa</h2>
      <div role="group" aria-label="Camadas do mapa" className="grid grid-cols-2 gap-2">
        {LAYERS.map(({ name, label }) => {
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
              <Marker name={name} />
              {label}
            </Button>
          );
        })}
      </div>
      {!hidden.has("paraciclos") && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span aria-hidden="true" className={cn(BADGE, "size-3 border-dashed")} />
          Borda tracejada: paraciclo do OpenStreetMap
        </p>
      )}
    </section>
  );
}
