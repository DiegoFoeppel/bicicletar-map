import type { Feature, FeatureCollection, LineString, MultiLineString, Point } from "geojson";

export type WayKind = "ciclovia" | "ciclofaixa" | "ciclorrota";

export type ProtectionClass =
  | "separada"
  | "reforcada"
  | "tachao"
  | "pintada"
  | "compartilhada"
  | "sem-informacao";

export type Separator =
  | "canteiro"
  | "tachao"
  | "balizador"
  | "jardineira"
  | "gelo-baiano"
  | "mureta"
  | "defensa"
  | "bloco"
  | "buffer"
  | "pintura";

export type Pavement = "asfalto" | "concreto" | "intertravado";

export type Direction = "bidirecional" | "unidirecional" | "unidirecional-bilateral";

export type WayProperties = {
  id: string;
  kind: WayKind;
  protection: ProtectionClass;
  name: string;
  stretch: string | null;
  position: string | null;
  direction: Direction | null;
  pavement: Pavement[];
  separators: Separator[];
  lengthKm: number | null;
  /** AAAA-MM-DD */
  openedOn: string | null;
  districts: string[];
  /** Ano de referência do trecho, quando a fonte informa. */
  refYear: number | null;
};

export type StationProperties = {
  id: string;
  name: string;
  district: string | null;
  region: string | null;
  /** Vagas cadastradas (capacidade), não bikes disponíveis agora. */
  docks: number | null;
  /** AAAA-MM-DD */
  openedOn: string | null;
  mini: boolean;
  sponsor: string | null;
};

export type ParkingProperties = {
  id: string;
  name: string;
  type: "paraciclo" | "bicicletario";
  racks: number | null;
  lockerSpots: number | null;
  hours: string | null;
  /** Os três abaixo só existem nos paraciclos do OpenStreetMap. */
  spots?: number | null;
  customersOnly?: boolean;
  osm?: OsmRef;
};

export type OsmRef = {
  /** Página do item no OpenStreetMap, para conferir ou corrigir. */
  url: string;
  /** AAAA-MM-DD da última edição. */
  editedOn: string;
};

export type ShopProperties = {
  id: string;
  name: string;
  address: string | null;
  district: string | null;
  phone: string | null;
  website: string | null;
  hours: string | null;
  repairs: boolean;
  osm: OsmRef;
};

export type DatasetMeta = {
  source: string;
  /** AAAA-MM-DD */
  downloadedAt: string;
  dataYear: number;
};

export type Dataset<F extends Feature> = FeatureCollection<F["geometry"], F["properties"]> & {
  meta: DatasetMeta;
};

export type WayFeature = Feature<LineString | MultiLineString, WayProperties>;
export type StationFeature = Feature<Point, StationProperties>;
export type ParkingFeature = Feature<Point, ParkingProperties>;
export type ShopFeature = Feature<Point, ShopProperties>;
