import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  subtitle?: string | null;
  /** Cor da classe ou camada: desenha uma barra à esquerda do título. */
  color?: string;
  onBack: () => void;
};

/** Cabeçalho das telas de detalhe: título e voltar (padrão do Metrofor). */
export function PanelHeader({ title, subtitle, color, onBack }: Props) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={cn("min-w-0 flex-1", color && "border-l-4 pl-2")}
        style={color ? { borderColor: color } : undefined}
      >
        <h2 className="text-lg leading-tight font-semibold">{title}</h2>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      <Button variant="ghost" size="icon-lg" onClick={onBack} aria-label="Voltar">
        <ArrowLeft className="size-6" />
      </Button>
    </div>
  );
}
