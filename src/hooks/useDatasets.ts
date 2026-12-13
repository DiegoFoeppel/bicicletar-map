import { useQuery } from "@tanstack/react-query";
import { loadParking, loadStations, loadWays } from "@/data/load";

// Os dados são estáticos: carrega uma vez por sessão.
const once = { staleTime: Infinity, gcTime: Infinity };

export const useWays = () => useQuery({ queryKey: ["vias"], queryFn: loadWays, ...once });
export const useStations = () =>
  useQuery({ queryKey: ["estacoes"], queryFn: loadStations, ...once });
export const useParking = () =>
  useQuery({ queryKey: ["paraciclos"], queryFn: loadParking, ...once });
