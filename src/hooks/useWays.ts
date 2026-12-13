import { useQuery } from "@tanstack/react-query";
import { loadWays } from "@/data/load";

// Os dados são estáticos: carrega uma vez por sessão.
export const useWays = () =>
  useQuery({ queryKey: ["vias"], queryFn: loadWays, staleTime: Infinity, gcTime: Infinity });
