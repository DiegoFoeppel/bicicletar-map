import { Map, MapControls } from "@/components/ui/map";
import { ThemeToggle } from "@/components/theme-toggle";
import { FORTALEZA } from "@/data/city";

export function MapView() {
  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <Map center={FORTALEZA.center} zoom={FORTALEZA.zoom}>
        <MapControls position="bottom-right" className="bottom-10" />
      </Map>
      <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 z-10">
        <ThemeToggle />
      </div>
    </main>
  );
}
