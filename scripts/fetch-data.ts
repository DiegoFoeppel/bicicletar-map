// Baixa as camadas do Fortaleza em Mapas e grava os JSON em public/data/.
// Uso: npm run data:fetch [-- --force]
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { buildDatasets, countLayers, LAYERS, serialize, type Datasets, type LayerName, type Sources } from "./lib/build.ts";
import type { SourceFeature } from "./lib/source.ts";

const API = "https://mapas.fortaleza.ce.gov.br/api/download/geojson";
const OUTPUT = new URL("../public/data/", import.meta.url);
const FILES = ["vias", "estacoes", "paraciclos"] as const;

async function download(name: LayerName): Promise<SourceFeature[]> {
  const url = `${API}/${LAYERS[name].id}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(90_000) });
  if (!response.ok) throw new Error(`${url} respondeu ${response.status}`);
  const body = (await response.json()) as { features?: unknown };
  if (!Array.isArray(body.features)) throw new Error(`${url} não devolveu um GeoJSON`);
  return body.features as SourceFeature[];
}

async function readPrevious(): Promise<Partial<Datasets>> {
  const entries = await Promise.all(
    FILES.map(async (file) => {
      try {
        return [file, JSON.parse(await readFile(new URL(`${file}.json`, OUTPUT), "utf8"))];
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return [file, undefined];
        throw error;
      }
    }),
  );
  return Object.fromEntries(entries);
}

async function main() {
  const force = process.argv.includes("--force");
  const names = Object.keys(LAYERS) as LayerName[];
  const downloaded = await Promise.all(names.map(download));
  const sources = Object.fromEntries(names.map((name, i) => [name, downloaded[i]])) as Sources;

  const previous = force ? {} : countLayers(await readPrevious());
  // "en-CA" formata como AAAA-MM-DD, no fuso de Fortaleza
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Fortaleza" });
  // Tudo é validado antes de gravar qualquer arquivo
  const data = buildDatasets(sources, previous, today);

  await mkdir(OUTPUT, { recursive: true });
  for (const file of FILES) {
    await writeFile(new URL(`${file}.json`, OUTPUT), serialize(data[file]));
    console.log(`${data[file].features.length} em ${fileURLToPath(new URL(`${file}.json`, OUTPUT))}`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
