import { LineSample } from "@/components/LineSample";
import { Button } from "@/components/ui/button";
import type { WayFeature } from "@/data/types";
import { NO_FILTERS, toggle, type WayFilters } from "@/lib/filters";
import { KIND_LABELS, KIND_ORDER, PROTECTION_ORDER, PROTECTION_STYLES } from "@/lib/ways";
import { cn } from "@/lib/utils";

type Props = {
  ways: WayFeature[];
  filters: WayFilters;
  onChange: (filters: WayFilters) => void;
};

/** Filtros por tipo e por classe; a lista de classes também é a legenda do mapa. */
export function WayFilterList({ ways, filters, onChange }: Props) {
  const filtered = filters.hiddenKinds.size + filters.hiddenClasses.size > 0;

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Tipo de via" className="flex flex-wrap gap-2">
        {KIND_ORDER.map((kind) => {
          const on = !filters.hiddenKinds.has(kind);
          return (
            <Button
              key={kind}
              size="sm"
              variant={on ? "default" : "outline"}
              aria-pressed={on}
              onClick={() =>
                onChange({ ...filters, hiddenKinds: toggle(filters.hiddenKinds, kind) })
              }
            >
              {KIND_LABELS[kind]}
            </Button>
          );
        })}
      </div>

      <div role="group" aria-label="Proteção" className="flex flex-col gap-1">
        {PROTECTION_ORDER.map((protection) => {
          const style = PROTECTION_STYLES[protection];
          const on = !filters.hiddenClasses.has(protection);
          const count = ways.filter((w) => w.properties.protection === protection).length;
          return (
            <button
              key={protection}
              type="button"
              aria-pressed={on}
              onClick={() =>
                onChange({
                  ...filters,
                  hiddenClasses: toggle(filters.hiddenClasses, protection),
                })
              }
              className={cn(
                "-mx-2 flex items-center gap-3 rounded-md px-2 py-1.5 text-left hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                !on && "opacity-40",
              )}
            >
              <LineSample {...style} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{style.label}</span>
                <span className="block text-xs text-muted-foreground">{style.description}</span>
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">{count}</span>
            </button>
          );
        })}
      </div>

      {filtered && (
        <Button variant="ghost" size="sm" className="self-start" onClick={() => onChange(NO_FILTERS)}>
          Mostrar tudo
        </Button>
      )}
    </div>
  );
}
