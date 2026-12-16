// Baixa lojas e paraciclos do OpenStreetMap, sem repetir o que já é oficial.
// Uso: npm run data:fetch-osm [-- --force]  (rode depois do data:fetch)
import { readFile, writeFile } from "node:fs/promises";
import type { Dataset, ParkingFeature, ShopFeature } from "../src/data/types.ts";
import { serialize } from "./lib/build.ts";
import { buildParking, buildShops, checkCount, osmDataset, type OsmElement } from "./lib/osm.ts";

const OUTPUT = new URL("../public/data/", import.meta.url);
const QUERY = `[out:json][timeout:150];
area["boundary"="administrative"]["admin_level"="8"]["name"="Fortaleza"]->.a;
(nwr(area.a)["amenity"="bicycle_parking"];nwr(area.a)["shop"="bicycle"];);
out center tags meta;`;

async function download(attempts = 5): Promise<OsmElement[]> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "User-Agent": "ciclofor-data-script" },
      body: new URLSearchParams({ data: QUERY }),
      signal: AbortSignal.timeout(180_000),
    });
    if (response.ok) {
      const body = (await response.json()) as { elements: OsmElement[]; remark?: string };
      // O Overpass responde 200 com resultado parcial quando estoura o tempo.
      if (body.remark) throw new Error(`Overpass: ${body.remark}`);
      return body.elements;
    }
    if (attempt === attempts) throw new Error(`Overpass respondeu ${response.status}`);
    console.log(`Overpass ocupado (${response.status}), tentando de novo…`);
    await new Promise((done) => setTimeout(done, 40_000));
  }
}

async function read<T>(file: string): Promise<T | undefined> {
  try {
    return JSON.parse(await readFile(new URL(`${file}.json`, OUTPUT), "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

async function main() {
  const force = process.argv.includes("--force");
  const official = await read<Dataset<ParkingFeature>>("paraciclos");
  if (!official) throw new Error("Rode npm run data:fetch antes");

  const elements = await download();
  const parking = buildParking(elements, official.features);
  const shops = buildShops(elements);

  const previous = async (file: string) =>
    force ? undefined : (await read<Dataset<ShopFeature>>(file))?.features.length;
  checkCount("paraciclos-osm", parking.features.length, await previous("paraciclos-osm"));
  checkCount("lojas", shops.features.length, await previous("lojas"));

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Fortaleza" });
  await writeFile(new URL("paraciclos-osm.json", OUTPUT), serialize(osmDataset(parking.features, today)));
  await writeFile(new URL("lojas.json", OUTPUT), serialize(osmDataset(shops.features, today)));

  console.log(`${parking.features.length} paraciclos; descartados:`, parking.dropped);
  console.log(`${shops.features.length} lojas; repetidas: ${shops.repeated}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
