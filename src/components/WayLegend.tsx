import { LineSample } from "@/components/LineSample";
import { PROTECTION_ORDER, PROTECTION_STYLES } from "@/lib/ways";

export function WayLegend() {
  return (
    <ul className="flex flex-col gap-2" aria-label="Legenda">
      {PROTECTION_ORDER.map((protection) => {
        const style = PROTECTION_STYLES[protection];
        return (
          <li key={protection} className="flex items-center gap-3">
            <LineSample {...style} />
            <div>
              <p className="text-sm font-medium">{style.label}</p>
              <p className="text-xs text-muted-foreground">{style.description}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
