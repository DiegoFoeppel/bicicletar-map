import { useState, type ReactNode } from "react";
import { ExternalLink, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ABOUT } from "@/config/about";
import type { DatasetMeta } from "@/data/types";
import { formatDate } from "@/lib/format";

const Link = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="underline underline-offset-3 hover:text-foreground"
  >
    {children}
  </a>
);

/** Aviso de projeto independente e fontes dos dados (adaptado do Metrofor). */
export function AboutDialog({ meta }: { meta?: DatasetMeta }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="w-full shrink-0 text-muted-foreground"
        onClick={() => setOpen(true)}
      >
        <Info />
        Sobre e fontes
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Sobre e fontes</DialogTitle>
            <DialogDescription>
              Projeto independente, sem vínculo com a Prefeitura de Fortaleza nem com o sistema de
              bicicletas compartilhadas Bicicletar (o Ciclofor só mostra onde ficam as estações).
            </DialogDescription>
          </DialogHeader>

          <section className="space-y-1.5">
            <h3 className="font-medium">Aviso</h3>
            <p className="text-muted-foreground">
              Os dados podem estar desatualizados ou incompletos e não são em tempo real: o app não
              sabe quantas bicicletas há em cada estação. A classificação de proteção das vias é
              deste projeto, feita a partir do tipo de separação informado. Pedale com atenção.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-medium">Fontes</h3>
            <ul className="list-disc space-y-1.5 pl-4 text-muted-foreground">
              {meta && (
                <li>
                  {meta.source} Dados de {meta.dataYear}, baixados em{" "}
                  {formatDate(meta.downloadedAt)}.
                </li>
              )}
              <li>
                Lojas e parte dos paraciclos: © colaboradores do{" "}
                <Link href="https://www.openstreetmap.org/copyright">OpenStreetMap</Link>, licença
                ODbL. São dados de voluntários, sem conferência deste projeto.
              </li>
              <li>
                Mapa base: <Link href="https://openfreemap.org">OpenFreeMap</Link> © OpenMapTiles,
                dados do{" "}
                <Link href="https://www.openstreetmap.org/copyright">OpenStreetMap</Link>.
              </li>
            </ul>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-medium">Código e correções</h3>
            <p className="text-muted-foreground">
              Achou algum dado errado? Abra uma issue.{" "}
              <Link href={ABOUT.githubUrl}>
                Repositório no GitHub <ExternalLink className="inline size-3" />
              </Link>
            </p>
          </section>
        </DialogContent>
      </Dialog>
    </>
  );
}
