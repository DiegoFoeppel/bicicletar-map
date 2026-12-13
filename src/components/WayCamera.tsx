import { useEffect } from "react";
import { useMap } from "@/components/ui/map";
import type { WayFeature } from "@/data/types";
import { wayBounds } from "@/lib/format";

/** Largura do painel lateral (w-96). */
const SIDEBAR = 384;
const MARGIN = 48;

type Props = { way: WayFeature | null; isMobile: boolean; panelOpen: boolean };

/** Enquadra a via selecionada na parte do mapa que o painel não cobre. */
export function WayCamera({ way, isMobile, panelOpen }: Props) {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded || !way) return;
    map.fitBounds(wayBounds(way), {
      padding: {
        top: MARGIN,
        right: MARGIN,
        bottom: isMobile ? Math.round(window.innerHeight * 0.5) + MARGIN / 2 : MARGIN,
        left: !isMobile && panelOpen ? SIDEBAR + MARGIN : MARGIN,
      },
      maxZoom: 16,
      duration: 800,
    });
    // Só reposiciona ao trocar de via: abrir ou fechar o painel não deve mexer no mapa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, isLoaded, way?.properties.id]);

  return null;
}
