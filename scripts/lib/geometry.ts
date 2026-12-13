const round = (value: number) => Math.round(value * 1e6) / 1e6;

// Retângulo folgado em volta de Fortaleza: pega coordenada trocada ou em UTM.
const BOUNDS = { west: -38.75, east: -38.35, south: -3.95, north: -3.6 };

export function position(value: unknown): [number, number] {
  if (!Array.isArray(value)) throw new Error("Coordenada ausente");
  const [lon, lat] = value as unknown[];
  if (
    typeof lon !== "number" ||
    typeof lat !== "number" ||
    !(lon >= BOUNDS.west && lon <= BOUNDS.east && lat >= BOUNDS.south && lat <= BOUNDS.north)
  ) {
    throw new Error(`Coordenada fora de Fortaleza: ${JSON.stringify(value)}`);
  }
  return [round(lon), round(lat)];
}

export function line(value: unknown): [number, number][] {
  if (!Array.isArray(value) || value.length < 2) throw new Error("Linha com menos de 2 pontos");
  return value.map(position);
}
