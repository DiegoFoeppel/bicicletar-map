import { useQuery } from "@tanstack/react-query";
import { loadOsmParking, loadParking, loadShops, loadStations, loadWays } from "@/data/load";

// Os dados são estáticos: carrega uma vez por sessão.
const once = { staleTime: Infinity, gcTime: Infinity };

export const useWays = () => useQuery({ queryKey: ["vias"], queryFn: loadWays, ...once });
export const useStations = () =>
  useQuery({ queryKey: ["estacoes"], queryFn: loadStations, ...once });
export const useParking = () =>
  useQuery({ queryKey: ["paraciclos"], queryFn: loadParking, ...once });
export const useShops = () => useQuery({ queryKey: ["lojas"], queryFn: loadShops, ...once });
export const useOsmParking = () =>
  useQuery({ queryKey: ["paraciclos-osm"], queryFn: loadOsmParking, ...once });
