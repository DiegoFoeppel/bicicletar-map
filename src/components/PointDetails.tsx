import { DetailList } from "@/components/DetailList";
import { PanelHeader } from "@/components/PanelHeader";
import type {
  DatasetMeta,
  OsmRef,
  ParkingFeature,
  ShopFeature,
  StationFeature,
} from "@/data/types";
import { formatDate } from "@/lib/format";
import { nearby, POINT_STYLES } from "@/lib/points";

const parkingType = { paraciclo: "Paraciclo", bicicletario: "Bicicletário" };

const Source = ({ meta }: { meta: DatasetMeta }) => (
  <p className="text-xs text-muted-foreground">
    Dados de {meta.dataYear}. {meta.source}
  </p>
);

/** Dado colaborativo: diz de onde vem, a idade e onde corrigir. */
const OsmNotice = ({ osm, meta }: { osm: OsmRef; meta: DatasetMeta }) => (
  <>
    <p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">
      Informação de voluntários do OpenStreetMap, não da Prefeitura, e pode estar errada. Editada
      pela última vez em {formatDate(osm.editedOn)}.{" "}
      <a href={osm.url} target="_blank" rel="noopener noreferrer" className="underline">
        Ver ou corrigir
      </a>
    </p>
    <p className="text-xs text-muted-foreground">
      {meta.source} Baixados em {formatDate(meta.downloadedAt)}.
    </p>
  </>
);

type ShopProps = { shop: ShopFeature; meta: DatasetMeta; onBack: () => void };

export function ShopDetails({ shop, meta, onBack }: ShopProps) {
  const p = shop.properties;
  return (
    <article className="flex flex-col gap-3">
      <PanelHeader
        title={p.name}
        subtitle="Loja de bicicleta"
        color={POINT_STYLES.lojas.color}
        onBack={onBack}
      />
      <DetailList
        rows={[
          ["Endereço", p.address],
          ["Bairro", p.district],
          ["Faz consertos", p.repairs ? "Sim" : null],
          ["Telefone", p.phone],
          ["Funcionamento", p.hours],
        ]}
      />
      {p.website && (
        <a
          href={p.website}
          target="_blank"
          rel="noopener noreferrer"
          className="truncate text-sm underline"
        >
          Site da loja
        </a>
      )}
      <OsmNotice osm={p.osm} meta={meta} />
    </article>
  );
}

type StationProps = {
  station: StationFeature;
  parking: ParkingFeature[];
  meta: DatasetMeta;
  onSelect: (id: string) => void;
  onBack: () => void;
};

export function StationDetails({ station, parking, meta, onSelect, onBack }: StationProps) {
  const p = station.properties;
  const close = nearby(station.geometry.coordinates, parking);

  return (
    <article className="flex flex-col gap-3">
      <PanelHeader
        title={p.name}
        subtitle={p.mini ? "Mini estação Bicicletar" : "Estação Bicicletar"}
        color={POINT_STYLES.estacoes.color}
        onBack={onBack}
      />
      <DetailList
        rows={[
          ["Bairro", p.district],
          ["Regional", p.region],
          ["Vagas cadastradas", p.docks],
          ["Inauguração", p.openedOn && formatDate(p.openedOn)],
          ["Patrocinador", p.sponsor],
        ]}
      />
      <p className="rounded-md bg-muted p-3 text-xs text-muted-foreground">
        Vagas é a capacidade da estação. Não há informação de bicicletas disponíveis agora.
      </p>

      {close.length > 0 && (
        <section className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold">Para estacionar por perto</h3>
          {close.map(({ feature, meters }) => (
            <button
              key={feature.properties.id}
              type="button"
              onClick={() => onSelect(feature.properties.id)}
              className="-mx-2 flex justify-between gap-3 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="min-w-0 truncate">{feature.properties.name}</span>
              <span className="shrink-0 text-muted-foreground">
                {feature.properties.osm && "OSM · "}
                {meters} m
              </span>
            </button>
          ))}
        </section>
      )}
      <Source meta={meta} />
    </article>
  );
}

type ParkingProps = { parking: ParkingFeature; meta: DatasetMeta; onBack: () => void };

export function ParkingDetails({ parking, meta, onBack }: ParkingProps) {
  const p = parking.properties;
  return (
    <article className="flex flex-col gap-3">
      <PanelHeader
        title={p.name}
        subtitle={parkingType[p.type]}
        color={POINT_STYLES.paraciclos.color}
        onBack={onBack}
      />
      <DetailList
        rows={[
          ["Paraciclos", p.racks],
          ["Vagas no bicicletário", p.lockerSpots],
          ["Vagas para bicicletas", p.spots ?? null],
          ["Acesso", p.customersOnly ? "Só para clientes" : null],
          ["Funcionamento", p.hours],
        ]}
      />
      {p.osm ? <OsmNotice osm={p.osm} meta={meta} /> : <Source meta={meta} />}
    </article>
  );
}
