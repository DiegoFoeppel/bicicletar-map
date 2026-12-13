import { DetailList } from "@/components/DetailList";
import { LineSample } from "@/components/LineSample";
import { PanelHeader } from "@/components/PanelHeader";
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
      <PanelHeader title={p.name} subtitle={p.stretch} color={style.color} onBack={onBack} />

      <div className="flex items-center gap-3 rounded-md bg-muted p-3">
        <LineSample {...style} />
        <div>
          <p className="text-sm font-medium">{style.label}</p>
          <p className="text-xs text-muted-foreground">{style.description}</p>
        </div>
      </div>

      <DetailList rows={rows} />

      <p className="text-xs text-muted-foreground">
        Dados de {meta.dataYear}
        {p.refYear && ` (trecho com referência de ${p.refYear})`}. {meta.source}
      </p>
    </article>
  );
}
