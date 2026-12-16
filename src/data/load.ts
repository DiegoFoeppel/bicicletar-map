import type { Feature } from "geojson";
import type { Dataset, ParkingFeature, ShopFeature, StationFeature, WayFeature } from "./types";

export async function loadDataset<F extends Feature>(file: string): Promise<Dataset<F>> {
  const url = `${import.meta.env.BASE_URL}data/${file}.json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Falha ao carregar ${url} (HTTP ${response.status})`);
  const data = (await response.json()) as Partial<Dataset<F>>;
  if (!data.meta || !Array.isArray(data.features) || data.features.length === 0) {
    throw new Error(`${url} inválido`);
  }
  return data as Dataset<F>;
}

export const loadWays = () => loadDataset<WayFeature>("vias");
export const loadStations = () => loadDataset<StationFeature>("estacoes");
export const loadParking = () => loadDataset<ParkingFeature>("paraciclos");
export const loadShops = () => loadDataset<ShopFeature>("lojas");
export const loadOsmParking = () => loadDataset<ParkingFeature>("paraciclos-osm");
