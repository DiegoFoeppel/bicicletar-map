import type { LayerName } from "@/components/LayerToggles";
import type { SearchItem } from "@/lib/search";

const GROUPS: [LayerName, string][] = [
  ["estacoes", "Estações"],
  ["vias", "Vias"],
  ["lojas", "Lojas e oficinas"],
  ["paraciclos", "Paraciclos"],
];

type Props = { results: SearchItem[]; onPick: (item: SearchItem) => void };

export function SearchResults({ results, onPick }: Props) {
  if (results.length === 0) {
    return <p className="text-sm text-muted-foreground">Nada encontrado.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {GROUPS.map(([layer, label]) => {
        const items = results.filter((r) => r.layer === layer);
        if (items.length === 0) return null;
        return (
          <section key={layer} aria-label={label}>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase">{label}</h2>
            <ul>
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onPick(item)}
                    className="-mx-2 flex w-[calc(100%+1rem)] flex-col rounded-md px-2 py-1.5 text-left hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="text-sm font-medium">{item.title}</span>
                    {item.subtitle && (
                      <span className="text-xs text-muted-foreground">{item.subtitle}</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
