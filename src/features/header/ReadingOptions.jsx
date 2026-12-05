import { Minus, Plus, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useI18n } from "@/lib/i18n.jsx";
import { cn } from "@/lib/utils";

export const DEFAULT_READING_SIZE = 12;
export const clampReadingSize = (n) => Math.max(8, Math.min(32, Number(n) || DEFAULT_READING_SIZE));

export function sanitizeReadingOptions(value) {
  if (!value || typeof value !== "object") return {};
  const { font, contrast, tint, focus, fontSize } = value;
  return { font: !!font, contrast: !!contrast, tint: !!tint, focus: !!focus, fontSize: clampReadingSize(fontSize) };
}

export function readingClassNames(options) {
  return cn(options.font && "reading-font", options.contrast && "reading-contrast", options.tint && "reading-tint", options.focus && "reading-focus");
}

/** Ayudas de lectura para dislexia: tipografía, contraste, fondo cálido, enfoque y tamaño. */
export function ReadingOptions({ options, onChange }) {
  const { tr } = useI18n();
  const size = clampReadingSize(options.fontSize);
  const active = size !== DEFAULT_READING_SIZE || options.font || options.contrast || options.tint || options.focus;
  const set = (patch) => onChange({ ...options, ...patch });

  const toggles = [
    ["font", tr("Tipografía accesible", "Accessible type"), tr("Formas de letra más fáciles de distinguir", "Letter shapes that are easier to tell apart")],
    ["contrast", tr("Contraste alto", "High contrast"), tr("Oscurece el texto secundario", "Darkens secondary text")],
    ["tint", tr("Fondo cálido", "Warm background"), tr("Reduce el blanco brillante", "Reduces bright white")],
    ["focus", tr("Enfoque de lectura", "Reading focus"), tr("Destaca el bloque sobre el que pasas", "Highlights the block under the pointer")],
  ];

  return (
    <Popover>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button variant={active ? "secondary" : "ghost"} size="icon-sm" aria-label={tr("Opciones de lectura para dislexia", "Dyslexia reading options")}>
              <Type />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>{tr("Opciones de lectura", "Reading options")}</TooltipContent>
      </Tooltip>
      <PopoverContent align="end" className="w-72">
        <div className="mb-3">
          <p className="text-sm font-semibold">{tr("Ayudas de lectura", "Reading aids")}</p>
          <p className="text-xs text-muted-foreground">{tr("Puedes combinar varias", "Choose more than one")}</p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Label className="text-xs">{tr("Tamaño base del texto", "Base text size")}</Label>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="icon-xs" aria-label={tr("Reducir texto dos píxeles", "Decrease text by two pixels")} onClick={() => set({ fontSize: clampReadingSize(size - 2) })}>
              <Minus />
            </Button>
            <input
              type="number"
              min={8}
              max={32}
              value={size}
              aria-label={tr("Tamaño base personalizado", "Custom base size")}
              onChange={(e) => set({ fontSize: clampReadingSize(e.target.value) })}
              className="h-6 w-12 rounded-md border border-input bg-background text-center text-xs"
            />
            <Button variant="outline" size="icon-xs" aria-label={tr("Aumentar texto dos píxeles", "Increase text by two pixels")} onClick={() => set({ fontSize: clampReadingSize(size + 2) })}>
              <Plus />
            </Button>
          </div>
        </div>
        <Separator className="my-3" />
        <div className="grid gap-3">
          {toggles.map(([key, label, help]) => (
            <Label key={key} className="flex cursor-pointer items-start gap-2.5 font-normal">
              <Checkbox checked={!!options[key]} onCheckedChange={(v) => set({ [key]: v === true })} className="mt-0.5" />
              <span className="grid gap-0.5">
                <span className="text-xs font-semibold">{label}</span>
                <span className="text-xs text-muted-foreground">{help}</span>
              </span>
            </Label>
          ))}
        </div>
        {active && (
          <Button variant="link" size="sm" className="mt-2 h-auto px-0" onClick={() => onChange({})}>
            {tr("Restablecer opciones", "Reset options")}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
