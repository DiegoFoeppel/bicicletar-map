import { ArrowLeft } from "lucide-react";
import { LineSample } from "@/components/LineSample";
import { Button } from "@/components/ui/button";
import type { DatasetMeta, WayFeature } from "@/data/types";
import {
  DIRECTION_LABELS,
  formatDate,
  formatKm,
  formatPavement,
  formatSeparators,
} from "@/lib/format";
import { KIND_LABELS, PROTECTION_STYLES } from "@/lib/ways";

type Props = {
  way: WayFeature;
  meta: DatasetMeta;
  onBack: () => void;
};

export function WayDetails({ way, meta, onBack }: Props) {
  const p = way.properties;
  const style = PROTECTION_STYLES[p.protection];

  // Campos sem valor na fonte não aparecem.
  const rows: [string, string | null][] = [
    ["Tipo", KIND_LABELS[p.kind]],
    ["Separação", formatSeparators(p.separators) || null],
    ["Pavimento", formatPavement(p.pavement) || null],
    ["Sentido", p.direction && DIRECTION_LABELS[p.direction]],
    ["Posição na via", p.position],
    ["Extensão do trecho", p.lengthKm === null ? null : formatKm(p.lengthKm)],
    ["Implantação", p.openedOn && formatDate(p.openedOn)],
    ["Bairros", p.districts.join(", ") || null],
  ];

  return (
    <article className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1 border-l-4 pl-2" style={{ borderColor: style.color }}>
          <h2 className="text-lg leading-tight font-semibold">{p.name}</h2>
          {p.stretch && <p className="text-sm text-muted-foreground">{p.stretch}</p>}
        </div>
        <Button variant="ghost" size="icon-lg" onClick={onBack} aria-label="Voltar">
          <ArrowLeft className="size-6" />
        </Button>
      </div>

      <div className="flex items-center gap-3 rounded-md bg-muted p-3">
        <LineSample {...style} />
        <div>
          <p className="text-sm font-medium">{style.label}</p>
          <p className="text-xs text-muted-foreground">{style.description}</p>
        </div>
      </div>

      <dl className="flex flex-col divide-y text-sm">
        {rows.map(
          ([label, value]) =>
            value && (
              <div key={label} className="flex justify-between gap-4 py-2">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right">{value}</dd>
              </div>
            ),
        )}
      </dl>

      <p className="text-xs text-muted-foreground">
        Dados de {meta.dataYear}
        {p.refYear && ` (trecho com referência de ${p.refYear})`}. {meta.source}
      </p>
    </article>
  );
}
