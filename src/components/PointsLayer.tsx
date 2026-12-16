import { useEffect, useRef } from "react";
import type { ExpressionSpecification, GeoJSONSource, MapMouseEvent } from "maplibre-gl";
import type { FeatureCollection, Point } from "geojson";
import { useMap } from "@/components/ui/map";
import { featureNear } from "@/lib/mapHit";
import { POINT_STYLES, pointLayerIds, type PointKind } from "@/lib/points";

type Props = {
  kind: PointKind;
  data: FeatureCollection<Point>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Camadas que, no mesmo toque, têm preferência sobre esta. */
  above?: string[];
};

/** Marcadores agrupados; clicar num grupo aproxima o mapa. */
export function PointsLayer({ kind, data, selectedId, onSelect, above = [] }: Props) {
  const { map, isLoaded } = useMap();
  const latest = useRef({ data, selectedId, onSelect, above });

  useEffect(() => {
    latest.current = { data, selectedId, onSelect, above };
  });

  useEffect(() => {
    if (!map || !isLoaded) return;
    const { color, letter } = POINT_STYLES[kind];
    const [point, cluster] = pointLayerIds(kind);
    const selected = `${kind}-selected`;
    const label = `${kind}-label`;

    // Paraciclo do OpenStreetMap é "vazado", para não passar por dado oficial.
    const solid = <T extends string>(official: T, osm: string): T | ExpressionSpecification =>
      kind === "paraciclos" ? ["case", ["has", "osm"], osm, official] : official;

    map.addSource(kind, {
      type: "geojson",
      data: latest.current.data,
      cluster: true,
      clusterRadius: 45,
      clusterMaxZoom: 13,
    });
    map.addLayer({
      id: selected,
      type: "circle",
      source: kind,
      filter: ["==", ["get", "id"], latest.current.selectedId ?? ""],
      paint: { "circle-radius": 16, "circle-color": color, "circle-opacity": 0.4 },
    });
    map.addLayer({
      id: cluster,
      type: "circle",
      source: kind,
      filter: ["has", "point_count"],
      paint: {
        "circle-color": color,
        "circle-radius": ["step", ["get", "point_count"], 14, 10, 17, 30, 21],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#ffffff",
      },
    });
    map.addLayer({
      id: point,
      type: "circle",
      source: kind,
      filter: ["!", ["has", "point_count"]],
      paint: {
        "circle-color": solid(color, "#ffffff"),
        "circle-radius": 9,
        "circle-stroke-width": 2,
        "circle-stroke-color": solid("#ffffff", color),
      },
    });
    map.addLayer({
      id: label,
      type: "symbol",
      source: kind,
      layout: {
        // Grupo mostra "B 12"; marcador sozinho, só a letra.
        "text-field": [
          "case",
          ["has", "point_count"],
          ["concat", letter, " ", ["to-string", ["get", "point_count"]]],
          letter,
        ],
        "text-font": ["Noto Sans Regular"],
        "text-size": 11,
        "text-allow-overlap": true,
        "text-ignore-placement": true,
      },
      paint: { "text-color": solid("#ffffff", color) },
    });

    const handleClick = ({ point: at }: MapMouseEvent) => {
      if (featureNear(map, at, latest.current.above)) return;
      const feature = featureNear(map, at, pointLayerIds(kind));
      if (!feature) return;
      if (feature.properties.cluster_id === undefined) {
        latest.current.onSelect(feature.properties.id as string);
        return;
      }
      const center = (feature.geometry as Point).coordinates as [number, number];
      void map
        .getSource<GeoJSONSource>(kind)
        ?.getClusterExpansionZoom(feature.properties.cluster_id as number)
        .then((zoom) => map.easeTo({ center, zoom }));
    };
    map.on("click", handleClick);

    return () => {
      map.off("click", handleClick);
      try {
        for (const id of [label, point, cluster, selected]) {
          if (map.getLayer(id)) map.removeLayer(id);
        }
        if (map.getSource(kind)) map.removeSource(kind);
      } catch {
        // o estilo do mapa pode estar sendo trocado
      }
    };
  }, [map, isLoaded, kind]);

  useEffect(() => {
    if (!map || !isLoaded) return;
    map.getSource<GeoJSONSource>(kind)?.setData(data);
  }, [map, isLoaded, kind, data]);

  useEffect(() => {
    const id = `${kind}-selected`;
    if (!map || !isLoaded || !map.getLayer(id)) return;
    map.setFilter(id, ["==", ["get", "id"], selectedId ?? ""]);
  }, [map, isLoaded, kind, selectedId]);

  return null;
}
