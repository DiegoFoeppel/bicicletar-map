import { useMemo, useState } from "react";
import { AppPanel } from "@/components/AppPanel";
import { OsmCredit, PanelFooter } from "@/components/PanelFooter";
import { LayerToggles, type LayerName } from "@/components/LayerToggles";
import { ParkingDetails, ShopDetails, StationDetails } from "@/components/PointDetails";
import { PointsLayer } from "@/components/PointsLayer";
import { SearchResults } from "@/components/SearchResults";
import { SelectionCamera, type Target } from "@/components/SelectionCamera";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Map, MapControls } from "@/components/ui/map";
import { WayDetails } from "@/components/WayDetails";
import { WayFilterList } from "@/components/WayFilterList";
import { WaysLayer } from "@/components/WaysLayer";
import { FORTALEZA } from "@/data/city";
import { useIsMobile } from "@/hooks/use-mobile";
import { useOsmParking, useParking, useShops, useStations, useWays } from "@/hooks/useDatasets";
import { isVisible, NO_FILTERS, toggle } from "@/lib/filters";
import { wayBounds } from "@/lib/format";
import { pointLayerIds } from "@/lib/points";
import { buildIndex, search, type SearchItem } from "@/lib/search";

export function MapView() {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(!isMobile);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [detailed, setDetailed] = useState(false);
  // Ao abrir, só vias e estações: quatro camadas juntas deixam o mapa cheio demais.
  const [hidden, setHidden] = useState<ReadonlySet<LayerName>>(new Set(["lojas", "paraciclos"]));

  const waysQuery = useWays();
  const stationsQuery = useStations();
  const parkingQuery = useParking();
  const ways = waysQuery.data;
  const stations = stationsQuery.data;
  const official = parkingQuery.data;
  const shopsQuery = useShops();
  const osmQuery = useOsmParking();
  const shops = shopsQuery.data;
  const osm = osmQuery.data;
  // Oficiais e do OSM formam uma camada só; cada item guarda de onde veio.
  const parking = useMemo(
    () => official && { ...official, features: [...official.features, ...(osm?.features ?? [])] },
    [official, osm],
  );

  const visibleWays = useMemo(
    () =>
      ways && {
        ...ways,
        features: hidden.has("vias") ? [] : ways.features.filter((w) => isVisible(w, filters)),
      },
    [ways, filters, hidden],
  );

  const [query, setQuery] = useState("");
  const index = useMemo(
    () => buildIndex(ways?.features ?? [], stations?.features ?? [], parking?.features ?? [], shops?.features ?? []),
    [ways, stations, parking, shops],
  );
  const searching = query.trim() !== "";

  // Derivado do que está visível: esconder pelo filtro ou pela camada também tira a seleção.
  const isSelected = (f: { properties: { id: string } }) => f.properties.id === selectedId;
  const way = visibleWays?.features.find(isSelected);
  const station = hidden.has("estacoes") ? undefined : stations?.features.find(isSelected);
  const rack = hidden.has("paraciclos") ? undefined : parking?.features.find(isSelected);

  let target: Target | null = null;
  if (way) target = { id: way.properties.id, bounds: wayBounds(way) };
  const shop = hidden.has("lojas") ? undefined : shops?.features.find(isSelected);
  const point = station ?? shop ?? rack;
  if (point) {
    const [lon, lat] = point.geometry.coordinates;
    target = { id: point.properties.id, bounds: [[lon, lat], [lon, lat]] };
  }

  const select = (id: string | null) => {
    setSelectedId(id);
    if (id) setIsOpen(true);
  };
  const show = (layer: LayerName, id: string) => {
    setHidden((current) => (current.has(layer) ? toggle(current, layer) : current));
    select(id);
  };
  const back = () => setSelectedId(null);
  const pick = (item: SearchItem) => {
    // Uma via escondida pelos filtros precisa voltar a aparecer.
    if (item.layer === "vias") setFilters(NO_FILTERS);
    show(item.layer, item.id);
  };

  const failed = [waysQuery, stationsQuery, parkingQuery, shopsQuery, osmQuery].filter((q) => q.error);

  const details = way ? (
    <WayDetails way={way} onBack={back} />
  ) : station ? (
    <StationDetails
      station={station}
      parking={parking?.features ?? []}
      onSelect={(id) => show("paraciclos", id)}
      onBack={back}
    />
  ) : shop ? (
    <ShopDetails shop={shop} onBack={back} />
  ) : rack ? (
    <ParkingDetails parking={rack} onBack={back} />
  ) : null;

  // Só item do OpenStreetMap tem aviso no rodapé; as fontes ficam em "Sobre e fontes".
  const osmItem = shop?.properties.osm ?? rack?.properties.osm;

  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <Map
        center={FORTALEZA.center}
        zoom={FORTALEZA.zoom}
        // Crédito curto e sempre à vista; o texto completo fica em "Sobre e fontes".
        attributionControl={{
          compact: true,
          customAttribution: ways && `Dados ${ways.meta.dataYear}: Prefeitura de Fortaleza`,
        }}
      >
        {visibleWays && (
          <WaysLayer
            data={visibleWays}
            selectedId={way?.properties.id ?? null}
            detailed={detailed}
            onSelect={select}
          />
        )}
        {parking && !hidden.has("paraciclos") && (
          <PointsLayer
            kind="paraciclos"
            data={parking}
            selectedId={selectedId}
            onSelect={select}
            above={[...pointLayerIds("estacoes"), ...pointLayerIds("lojas")]}
          />
        )}
        {shops && !hidden.has("lojas") && (
          <PointsLayer
            kind="lojas"
            data={shops}
            selectedId={selectedId}
            onSelect={select}
            above={pointLayerIds("estacoes")}
          />
        )}
        {stations && !hidden.has("estacoes") && (
          <PointsLayer kind="estacoes" data={stations} selectedId={selectedId} onSelect={select} />
        )}
        <SelectionCamera target={target} isMobile={isMobile} panelOpen={isOpen} />
        {!isMobile && <MapControls position="bottom-right" className="bottom-10" />}
      </Map>

      <AppPanel open={isOpen} onOpenChange={setIsOpen}>
        {details ?? (
          <>
            <header>
              <h1 className="text-xl font-semibold">Ciclofor</h1>
              {/* No celular o subtítulo sai para a busca caber no painel recolhido. */}
              <p className="hidden text-sm text-muted-foreground md:block">
                Mapa cicloviário de Fortaleza
              </p>
            </header>
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onFocus={() => setIsOpen(true)}
              placeholder="Buscar por nome ou bairro"
              aria-label="Buscar por nome ou bairro"
              className="shrink-0"
            />
            {waysQuery.isPending && <p role="status">Carregando as vias…</p>}
            {failed.length > 0 && (
              <div role="alert" className="flex flex-col items-start gap-2">
                <p className="font-medium text-destructive">Não foi possível carregar os dados.</p>
                <Button variant="outline" onClick={() => failed.forEach((q) => void q.refetch())}>
                  Tentar novamente
                </Button>
              </div>
            )}
            {searching ? (
              <SearchResults results={search(index, query)} onPick={pick} />
            ) : (
              <>
                <LayerToggles
                  hidden={hidden}
                  onToggle={(layer) => setHidden((current) => toggle(current, layer))}
                />
                {ways && !hidden.has("vias") && (
                  <WayFilterList
                    ways={ways.features}
                    filters={filters}
                    onChange={setFilters}
                    detailed={detailed}
                    onDetailedChange={setDetailed}
                  />
                )}
              </>
            )}
          </>
        )}
        <PanelFooter meta={ways?.meta}>{osmItem && <OsmCredit osm={osmItem} />}</PanelFooter>
      </AppPanel>

      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 z-40">
        <ThemeToggle />
      </div>
    </main>
  );
}
