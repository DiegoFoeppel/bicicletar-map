import { LineSample } from "@/components/LineSample";
import { Button } from "@/components/ui/button";
import type { WayFeature } from "@/data/types";
import { NO_FILTERS, toggle, type WayFilters } from "@/lib/filters";
import { KIND_LABELS, KIND_ORDER, KIND_STYLES, PROTECTION_ORDER, PROTECTION_STYLES } from "@/lib/ways";
import { cn } from "@/lib/utils";

type Props = {
  ways: WayFeature[];
  filters: WayFilters;
  onChange: (filters: WayFilters) => void;
  detailed: boolean;
  onDetailedChange: (detailed: boolean) => void;
};

/** Filtros por tipo e por classe; também servem de legenda do mapa. */
export function WayFilterList({ ways, filters, onChange, detailed, onDetailedChange }: Props) {
  const filtered = filters.hiddenKinds.size + filters.hiddenClasses.size > 0;

  const toggleDetail = () => {
    // Sem a lista à vista, um filtro de proteção ficaria escondendo vias sem aviso.
    if (detailed) onChange({ ...filters, hiddenClasses: NO_FILTERS.hiddenClasses });
    onDetailedChange(!detailed);
  };

  return (
    <section className="flex shrink-0 flex-col gap-3 rounded-lg border p-3">
      <div className="flex h-6 items-center justify-between">
        <h2 className="text-sm font-semibold">Filtrar vias</h2>
        {filtered && (
          <Button variant="link" size="sm" className="px-0" onClick={() => onChange(NO_FILTERS)}>
            Mostrar tudo
          </Button>
        )}
      </div>

      <h3 className="text-xs font-semibold text-muted-foreground uppercase">Tipo</h3>
      <div role="group" aria-label="Tipo de via" className="grid grid-cols-3 gap-2">
        {KIND_ORDER.map((kind) => {
          const on = !filters.hiddenKinds.has(kind);
          return (
            <Button
              key={kind}
              size="sm"
              variant={on ? "secondary" : "outline"}
              aria-pressed={on}
              className={cn(
                detailed ? "rounded-full" : "h-auto flex-col gap-1.5 py-2",
                !on && "text-muted-foreground line-through",
              )}
              onClick={() =>
                onChange({ ...filters, hiddenKinds: toggle(filters.hiddenKinds, kind) })
              }
            >
              {!detailed && <LineSample {...KIND_STYLES[kind]} />}
              {KIND_LABELS[kind]}
            </Button>
          );
        })}
      </div>

      <Button variant="outline" size="sm" aria-pressed={detailed} onClick={toggleDetail}>
        {detailed ? "Voltar à visão simples" : "Ver nível de proteção"}
      </Button>

      {detailed && (
        <>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase">Proteção</h3>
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
                  "-mx-2 flex items-center gap-3 rounded-md px-2 py-1 text-left hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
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
        </>
      )}
    </section>
  );
}
