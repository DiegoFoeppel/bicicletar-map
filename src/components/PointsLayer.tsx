import { useEffect, useRef, useState } from "react";
import type { ExpressionSpecification, GeoJSONSource, MapMouseEvent } from "maplibre-gl";
import type { FeatureCollection, Point } from "geojson";
import { MapPopup, useMap } from "@/components/ui/map";
import { featureNear } from "@/lib/mapHit";
import { addIcon, MARKER_COLORS } from "@/lib/markerIcons";
import { pointLayerIds, type PointKind } from "@/lib/points";

type Props = {
  kind: PointKind;
  data: FeatureCollection<Point>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Camadas que, no mesmo toque, têm preferência sobre esta. */
  above?: string[];
};

/** A partir deste zoom estações e lojas mostram o nome no próprio mapa. */
const NAME_ZOOM = 15;

type Hover = { id: string; name: string; longitude: number; latitude: number };

/** Marcadores agrupados; clicar num grupo aproxima o mapa. */
export function PointsLayer({ kind, data, selectedId, onSelect, above = [] }: Props) {
  const { map, isLoaded, resolvedTheme } = useMap();
  const latest = useRef({ data, selectedId, onSelect, above });
  const [hover, setHover] = useState<Hover | null>(null);

  useEffect(() => {
    latest.current = { data, selectedId, onSelect, above };
  });

  useEffect(() => {
    if (!map || !isLoaded) return;
    const theme = resolvedTheme === "light" ? "light" : "dark";
    const [point, cluster] = pointLayerIds(kind);
    const selected = `${kind}-selected`;
    const name = `${kind}-name`;
    const { ink, fill } = MARKER_COLORS[theme];
    const single = addIcon(map, kind, "um", theme);
    const group = addIcon(map, kind, "grupo", theme);
    // Paraciclo do OpenStreetMap tem borda tracejada, para não passar por dado oficial.
    const image: ExpressionSpecification | string =
      kind === "paraciclos"
        ? ["case", ["has", "osm"], addIcon(map, kind, "osm", theme), single]
        : single;
    const overlap = { "icon-allow-overlap": true, "icon-ignore-placement": true };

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
      paint: { "circle-radius": 18, "circle-color": ink, "circle-opacity": 0.3 },
    });
    map.addLayer({
      id: cluster,
      type: "symbol",
      source: kind,
      filter: ["has", "point_count"],
      layout: { "icon-image": group, ...overlap },
    });
    map.addLayer({
      id: point,
      type: "symbol",
      source: kind,
      filter: ["!", ["has", "point_count"]],
      layout: { "icon-image": image, ...overlap },
    });

    // Paraciclos são muitos e quase todos sem nome: ficam só com o marcador.
    if (kind !== "paraciclos") {
      map.addLayer({
        id: name,
        type: "symbol",
        source: kind,
        minzoom: NAME_ZOOM,
        filter: ["!", ["has", "point_count"]],
        layout: {
          "text-field": ["get", "name"],
          "text-font": ["Noto Sans Regular"],
          "text-size": 11,
          "text-anchor": "top",
          "text-offset": [0, 1.3],
          "text-max-width": 9,
        },
        paint: { "text-color": ink, "text-halo-color": fill, "text-halo-width": 1.2 },
      });
    }

    // Só onde há mouse; no toque o nome aparece na ficha.
    const handleMove = ({ point: at }: MapMouseEvent) => {
      if (!window.matchMedia("(hover: hover)").matches) return;
      // Com o nome já escrito sob o marcador, o balão só repetiria.
      if (kind !== "paraciclos" && map.getZoom() >= NAME_ZOOM) {
        setHover(null);
        return;
      }
      const feature = featureNear(map, at, latest.current.above)
        ? undefined
        : featureNear(map, at, [point]);
      if (!feature) {
        setHover(null);
        return;
      }
      const [longitude, latitude] = (feature.geometry as Point).coordinates;
      const { id, name } = feature.properties as { id: string; name: string };
      setHover((current) => (current?.id === id ? current : { id, name, longitude, latitude }));
    };
    const handleOut = () => setHover(null);
    map.on("mousemove", handleMove);
    map.on("mouseout", handleOut);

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
      map.off("mousemove", handleMove);
      map.off("mouseout", handleOut);
      setHover(null);
      try {
        for (const id of [name, point, cluster, selected]) {
          if (map.getLayer(id)) map.removeLayer(id);
        }
        if (map.getSource(kind)) map.removeSource(kind);
      } catch {
        // o estilo do mapa pode estar sendo trocado
      }
    };
  }, [map, isLoaded, kind, resolvedTheme]);

  useEffect(() => {
    if (!map || !isLoaded) return;
    map.getSource<GeoJSONSource>(kind)?.setData(data);
  }, [map, isLoaded, kind, data]);

  useEffect(() => {
    const id = `${kind}-selected`;
    if (!map || !isLoaded || !map.getLayer(id)) return;
    map.setFilter(id, ["==", ["get", "id"], selectedId ?? ""]);
  }, [map, isLoaded, kind, selectedId]);

  if (!hover) return null;
  return (
    <MapPopup
      key={hover.id}
      longitude={hover.longitude}
      latitude={hover.latitude}
      offset={14}
      closeOnClick={false}
      className="pointer-events-none px-2 py-1 text-xs font-medium"
    >
      {hover.name}
    </MapPopup>
  );
}
