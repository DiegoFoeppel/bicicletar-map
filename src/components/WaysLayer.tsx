import { useEffect, useRef } from "react";
import type { GeoJSONSource, MapMouseEvent } from "maplibre-gl";
import type { FeatureCollection } from "geojson";
import { useMap } from "@/components/ui/map";
import { featureNear } from "@/lib/mapHit";
import { labelLayerId } from "@/lib/mapStyle";
import { pointLayerIds } from "@/lib/points";
import { PROTECTION_ORDER, PROTECTION_STYLES } from "@/lib/ways";

const SOURCE = "ways";
const SELECTED = "ways-selected";
const HIT = "ways-hit";

const layerId = (protection: string) => `ways-${protection}`;

type Props = {
  data: FeatureCollection;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
};

/** Desenha as vias. O MapGeoJSON do mapcn só responde a cliques em áreas, não em linhas. */
export function WaysLayer({ data, selectedId, onSelect }: Props) {
  const { map, isLoaded, resolvedTheme } = useMap();
  const latest = useRef({ data, selectedId, onSelect });

  useEffect(() => {
    latest.current = { data, selectedId, onSelect };
  });

  useEffect(() => {
    if (!map || !isLoaded) return;

    // Acima das ruas do mapa base e abaixo dos nomes, para continuarem legíveis.
    const beforeId = labelLayerId(map.getStyle().layers);
    map.addSource(SOURCE, { type: "geojson", data: latest.current.data });

    map.addLayer(
      {
        id: SELECTED,
        type: "line",
        source: SOURCE,
        filter: ["==", ["get", "id"], latest.current.selectedId ?? ""],
        layout: { "line-cap": "round", "line-join": "round" },
        // Contorno neutro, para não se confundir com as cores das classes.
        paint: {
          "line-color": resolvedTheme === "dark" ? "#ffffff" : "#111827",
          "line-width": 13,
          "line-opacity": 0.55,
        },
      },
      beforeId,
    );
    // A mais protegida é desenhada por último, por cima das outras.
    for (const protection of [...PROTECTION_ORDER].reverse()) {
      const { color, width, dash } = PROTECTION_STYLES[protection];
      map.addLayer(
        {
          id: layerId(protection),
          type: "line",
          source: SOURCE,
          filter: ["==", ["get", "protection"], protection],
          layout: { "line-cap": dash && dash[0] >= 1 ? "butt" : "round", "line-join": "round" },
          paint: {
            "line-color": color,
            "line-width": ["interpolate", ["linear"], ["zoom"], 11, width * 0.6, 15, width * 1.4],
            ...(dash ? { "line-dasharray": dash } : {}),
          },
        },
        beforeId,
      );
    }
    map.addLayer({
      id: HIT,
      type: "line",
      source: SOURCE,
      paint: { "line-width": 14, "line-opacity": 0 },
    });

    const points = (["estacoes", "lojas", "paraciclos"] as const).flatMap(pointLayerIds);
    const featureAt = ({ point }: MapMouseEvent) => featureNear(map, point, [HIT]);
    const handleClick = (event: MapMouseEvent) => {
      // Toque em marcador é tratado pela camada de pontos.
      if (featureNear(map, event.point, points)) return;
      latest.current.onSelect((featureAt(event)?.properties.id as string) ?? null);
    };
    const handleMove = (event: MapMouseEvent) => {
      const hit = featureNear(map, event.point, [...points, HIT]);
      map.getCanvas().style.cursor = hit ? "pointer" : "";
    };

    map.on("click", handleClick);
    map.on("mousemove", handleMove);

    return () => {
      map.off("click", handleClick);
      map.off("mousemove", handleMove);
      try {
        for (const id of [HIT, ...PROTECTION_ORDER.map(layerId), SELECTED]) {
          if (map.getLayer(id)) map.removeLayer(id);
        }
        if (map.getSource(SOURCE)) map.removeSource(SOURCE);
      } catch {
        // o estilo do mapa pode estar sendo trocado
      }
    };
    // O tema troca o estilo do mapa, o que recria as camadas e passa por isLoaded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, isLoaded]);

  useEffect(() => {
    if (!map || !isLoaded) return;
    map.getSource<GeoJSONSource>(SOURCE)?.setData(data);
  }, [map, isLoaded, data]);

  useEffect(() => {
    if (!map || !isLoaded || !map.getLayer(SELECTED)) return;
    map.setFilter(SELECTED, ["==", ["get", "id"], selectedId ?? ""]);
  }, [map, isLoaded, selectedId]);

  return null;
}
