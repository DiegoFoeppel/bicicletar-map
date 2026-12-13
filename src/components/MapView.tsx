import { useMemo, useState } from "react";
import { AppPanel } from "@/components/AppPanel";
import { PointsLayer } from "@/components/PointsLayer";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { WayCamera } from "@/components/WayCamera";
import { WayDetails } from "@/components/WayDetails";
import { Map, MapControls } from "@/components/ui/map";
import { WayFilterList } from "@/components/WayFilterList";
import { WaysLayer } from "@/components/WaysLayer";
import { FORTALEZA } from "@/data/city";
import { useIsMobile } from "@/hooks/use-mobile";
import { useParking, useStations, useWays } from "@/hooks/useDatasets";
import { isVisible, NO_FILTERS } from "@/lib/filters";
import { pointLayerIds } from "@/lib/points";

export function MapView() {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(!isMobile);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: ways, isPending, error, refetch } = useWays();
  const [filters, setFilters] = useState(NO_FILTERS);
  const { data: stations } = useStations();
  const { data: parking } = useParking();

  const visibleWays = useMemo(
    () => ways && { ...ways, features: ways.features.filter((w) => isVisible(w, filters)) },
    [ways, filters],
  );
  // Derivado da lista visível: esconder a via pelo filtro também tira a seleção.
  const selected = visibleWays?.features.find((w) => w.properties.id === selectedId) ?? null;

  const selectWay = (id: string | null) => {
    setSelectedId(id);
    if (id) setIsOpen(true);
  };

  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <Map center={FORTALEZA.center} zoom={FORTALEZA.zoom}>
        {visibleWays && <WaysLayer data={visibleWays} selectedId={selected?.properties.id ?? null} onSelect={selectWay} />}
        {parking && (
          <PointsLayer
            kind="paraciclos"
            data={parking}
            selectedId={selectedId}
            onSelect={selectWay}
            above={pointLayerIds("estacoes")}
          />
        )}
        {stations && (
          <PointsLayer kind="estacoes" data={stations} selectedId={selectedId} onSelect={selectWay} />
        )}
        <WayCamera way={selected} isMobile={isMobile} panelOpen={isOpen} />
        {!isMobile && <MapControls position="bottom-right" className="bottom-10" />}
      </Map>

      <AppPanel open={isOpen} onOpenChange={setIsOpen}>
        {ways && selected ? (
          <WayDetails way={selected} meta={ways.meta} onBack={() => setSelectedId(null)} />
        ) : (
          <>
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
                <WayFilterList ways={ways.features} filters={filters} onChange={setFilters} />
                <p className="text-xs text-muted-foreground">
                  Dados de {ways.meta.dataYear}. {ways.meta.source}
                </p>
              </>
            )}
          </>
        )}
      </AppPanel>

      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 z-[60]">
        <ThemeToggle />
      </div>
    </main>
  );
}
