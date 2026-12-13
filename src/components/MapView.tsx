import { useState } from "react";
import { AppPanel } from "@/components/AppPanel";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Map, MapControls } from "@/components/ui/map";
import { WayLegend } from "@/components/WayLegend";
import { WaysLayer } from "@/components/WaysLayer";
import { FORTALEZA } from "@/data/city";
import { useIsMobile } from "@/hooks/use-mobile";
import { useWays } from "@/hooks/useWays";

export function MapView() {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(!isMobile);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: ways, isPending, error, refetch } = useWays();

  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <Map center={FORTALEZA.center} zoom={FORTALEZA.zoom}>
        {ways && <WaysLayer data={ways} selectedId={selectedId} onSelect={setSelectedId} />}
        {!isMobile && <MapControls position="bottom-right" className="bottom-10" />}
      </Map>

      <AppPanel open={isOpen} onOpenChange={setIsOpen}>
        <header>
          <h1 className="text-xl font-semibold">Bicicletar</h1>
          <p className="text-sm text-muted-foreground">Mapa cicloviário de Fortaleza</p>
        </header>
        {isPending && <p role="status">Carregando as vias…</p>}
        {error && (
          <div role="alert" className="flex flex-col items-start gap-2">
            <p className="font-medium text-destructive">Não foi possível carregar as vias.</p>
            <Button variant="outline" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          </div>
        )}
        {ways && (
          <>
            <WayLegend />
            <p className="text-xs text-muted-foreground">
              Dados de {ways.meta.dataYear}. {ways.meta.source}
            </p>
          </>
        )}
      </AppPanel>

      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 z-[60]">
        <ThemeToggle />
      </div>
    </main>
  );
}
