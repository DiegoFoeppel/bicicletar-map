// O mapcn baixa o worker do MapLibre de unpkg.com quando nenhum é informado.
// Servindo pelo próprio app, não há dependência externa (e o app poderá funcionar offline).
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

// Precisa ser importado antes do componente de mapa, que só define o worker se não houver um.
void import("maplibre-gl").then((lib) => lib.setWorkerUrl(workerUrl));
