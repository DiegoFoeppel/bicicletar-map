import { useEffect } from "react";
import { useMap } from "@/components/ui/map";

/** Largura do painel lateral (w-96). */
const SIDEBAR = 384;
const MARGIN = 48;

export type Target = { id: string; bounds: [[number, number], [number, number]] };

type Props = { target: Target | null; isMobile: boolean; panelOpen: boolean };

/** Enquadra o item selecionado na parte do mapa que o painel não cobre. */
export function SelectionCamera({ target, isMobile, panelOpen }: Props) {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded || !target) return;
    map.fitBounds(target.bounds, {
      padding: {
        top: MARGIN,
        right: MARGIN,
        bottom: isMobile ? Math.round(window.innerHeight * 0.5) + MARGIN / 2 : MARGIN,
        left: !isMobile && panelOpen ? SIDEBAR + MARGIN : MARGIN,
      },
      maxZoom: 16,
      duration: 800,
    });
    // Só reposiciona ao trocar de item: abrir ou fechar o painel não deve mexer no mapa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, isLoaded, target?.id]);

  return null;
}
