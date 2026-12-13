import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

// Pontos do painel inferior: só o topo, metade, quase tela cheia.
export const PEEK = "132px";
const HALF = 0.5;
const FULL = 0.92;
const SNAP_POINTS = [PEEK, HALF, FULL];

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

/** Painel lateral no desktop e inferior no celular (mesmo padrão do Metrofor). */
export function AppPanel({ open, onOpenChange, children }: Props) {
  const isMobile = useIsMobile();
  const [snap, setSnap] = useState<string | number | null>(open ? HALF : PEEK);

  // Acompanha o pai abrindo o painel (ex.: tocar numa via no mapa).
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    setSnap(open ? (snap === PEEK ? HALF : snap) : PEEK);
  }

  if (isMobile) {
    return (
      <Drawer
        open
        modal={false}
        disablePointerDismissal
        showSwipeHandle
        snapPoints={SNAP_POINTS}
        snapPoint={snap}
        snapToSequentialPoints
        onSnapPointChange={(next) => {
          setSnap(next);
          setPrevOpen(next !== PEEK);
          onOpenChange(next !== PEEK);
        }}
      >
        <DrawerContent
          aria-label="Painel das vias"
          className="shadow-2xl [&_[data-slot=drawer-swipe-handle]]:h-7! [&_[data-slot=drawer-swipe-handle]]:items-center!"
        >
          <DrawerTitle className="sr-only">Painel das vias</DrawerTitle>
          {/* Só a parte acima do ponto atual fica visível. */}
          <div
            className={cn(
              "flex min-h-0 flex-col gap-3 overflow-y-auto px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]",
              snap !== FULL && "touch-none overflow-hidden",
            )}
            style={{ height: "calc(100dvh - var(--drawer-snap-point-offset, 0px) - 0.75rem)" }}
          >
            {children}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <div
      className={cn(
        "absolute inset-y-0 left-0 z-10 w-96 transition-transform duration-300",
        !open && "-translate-x-full",
      )}
    >
      <aside
        aria-label="Painel das vias"
        inert={!open}
        className="flex h-full flex-col gap-3 overflow-y-auto border-r bg-background p-4 shadow-xl"
      >
        {children}
      </aside>
      <Button
        variant="outline"
        onClick={() => onOpenChange(!open)}
        aria-label={open ? "Recolher painel" : "Abrir painel"}
        aria-expanded={open}
        className="absolute top-1/2 -right-6 h-14 w-6 -translate-y-1/2 rounded-l-none border-l-0 bg-background px-0 shadow-md"
      >
        {open ? <ChevronLeft /> : <ChevronRight />}
      </Button>
    </div>
  );
}
