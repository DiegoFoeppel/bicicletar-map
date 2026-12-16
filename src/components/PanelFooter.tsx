import type { ReactNode } from "react";
import { AboutDialog } from "@/components/AboutDialog";
import type { DatasetMeta, OsmRef } from "@/data/types";
import { formatDate } from "@/lib/format";

/** Crédito e aviso de um item do OpenStreetMap, num texto só. */
export function OsmCredit({ osm }: { osm: OsmRef }) {
  return (
    <>
      Informação de voluntários do OpenStreetMap, não da Prefeitura: pode estar errada. Editada em{" "}
      {formatDate(osm.editedOn)}.{" "}
      <a href={osm.url} target="_blank" rel="noopener noreferrer" className="underline">
        Ver ou corrigir
      </a>
      . © colaboradores do OpenStreetMap (ODbL).
    </>
  );
}

/**
 * Rodapé único de todas as telas do painel: fica na base, com pouco ou muito conteúdo.
 * No desktop continua preso ali mesmo quando o painel rola.
 */
export function PanelFooter({ children, meta }: { children?: ReactNode; meta?: DatasetMeta }) {
  return (
    <footer className="mt-auto flex shrink-0 flex-col gap-1 border-t pt-3 md:sticky md:-bottom-4 md:-mb-4 md:bg-background md:pb-3">
      {children && <p className="text-xs text-muted-foreground">{children}</p>}
      <AboutDialog meta={meta} />
    </footer>
  );
}
