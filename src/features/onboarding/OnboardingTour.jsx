import { useLayoutEffect, useState } from "react";
import { BookOpen, FolderTree, Link2, Map as MapIcon, MousePointerClick, Sparkles, Star, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n.jsx";

const STEPS = [
  {
    Icon: MapIcon,
    title: ["Tu código, explicado para diseñadores", "Your code, explained for designers"],
    body: [
      "Code Repo convierte cualquier repositorio de GitHub en un mapa visual. Verás cómo se organizan los archivos, qué hace cada parte y cómo se relacionan, sin necesidad de leer código.",
      "Code Repo turns any GitHub repository into a visual map. See how files are organized, what each part does and how they relate, with no code reading required.",
    ],
  },
  {
    Icon: Link2,
    target: "repo-input",
    title: ["Obtén la URL del repositorio", "Get the repository URL"],
    body: [
      "En GitHub, pulsa el botón verde Code y copia la URL de la pestaña HTTPS. También puedes elegir un design system abierto desde el desplegable del campo.",
      "On GitHub, click the green Code button and copy the URL from the HTTPS tab. You can also pick an open design system from the field's dropdown.",
    ],
  },
  {
    Icon: Zap,
    target: "repo-submit",
    title: ["Pégala y pulsa Mapear repositorio", "Paste it and click Map repository"],
    body: ["En unos segundos verás el mapa completo del repositorio.", "The full map will appear in a few seconds."],
  },
  {
    Icon: MousePointerClick,
    target: "canvas",
    side: "left",
    title: ["Haz clic en cualquier pieza del mapa", "Click on any piece of the map"],
    body: [
      "Cada tarjeta es una parte del proyecto. Al hacer clic, el panel derecho explica qué es y para qué sirve, y el árbol marca su archivo.",
      "Each card is a part of the project. Clicking one opens the right panel with what it is and what it does, and the tree highlights its file.",
    ],
  },
  {
    Icon: FolderTree,
    target: "tree",
    side: "right",
    title: ["El árbol de archivos", "The file tree"],
    body: [
      "A la izquierda están todos los archivos del repositorio. Haz clic en un archivo o carpeta para ver qué hace y resaltarlo en el mapa.",
      "On the left are all the repository files. Click any file or folder to see what it does and highlight it on the map.",
    ],
  },
  {
    Icon: Star,
    target: "repo-menu",
    title: ["Guarda tus repositorios favoritos", "Save your favourite repositories"],
    body: [
      "Abre el desplegable junto al campo y pulsa la estrella de un repositorio para guardarlo en la sección Guardados.",
      "Open the dropdown next to the field and click a repository's star to keep it in the Saved section.",
    ],
  },
  {
    Icon: BookOpen,
    target: "guide-fab",
    title: ["La guía del proyecto", "The project guide"],
    body: [
      "El botón flotante abre la guía: un resumen del proyecto en lenguaje de diseño.",
      "The floating button opens the guide: a project summary in design language.",
    ],
    closeGuide: true,
  },
  {
    Icon: Sparkles,
    target: "metrics",
    openGuide: true,
    title: ["Explora las categorías desde la guía", "Explore categories from the guide"],
    body: [
      "Las cards de métricas (Componentes, Tokens, Documentación, Assets) iluminan esos elementos en el mapa y en el árbol.",
      "The metric cards (Components, Tokens, Documentation, Assets) highlight those elements on the map and in the tree.",
    ],
  },
];

const WIDTH = 340;
const MARGIN = 12;
const GAP = 14;

function placeCard(rect, side) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const estHeight = 260;
  let left;
  let top;
  if (side === "left") {
    left = rect.left - GAP - WIDTH;
    top = rect.top;
  } else if (side === "right") {
    left = rect.right + GAP;
    top = rect.top;
  } else {
    left = rect.left + rect.width / 2 - WIDTH / 2;
    top = vh - rect.bottom > estHeight + GAP ? rect.bottom + GAP : rect.top - GAP - estHeight;
  }
  return {
    left: Math.max(MARGIN, Math.min(left, vw - WIDTH - MARGIN)),
    top: Math.max(MARGIN, Math.min(top, vh - estHeight - MARGIN)),
  };
}

/** Recorrido guiado con foco sobre cada zona de la interfaz. */
export function OnboardingTour({ open, onClose, guideOpen, setGuideOpen }) {
  const { lang, tr } = useI18n();
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState(null);
  const i = lang === "es" ? 0 : 1;
  const current = STEPS[step];

  useLayoutEffect(() => {
    if (open) setStep(0);
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !current) return undefined;
    if (current.openGuide && !guideOpen) setGuideOpen(true);
    if (current.closeGuide && guideOpen) setGuideOpen(false);
    const measure = () => {
      const el = current.target ? document.querySelector(`[data-tour="${current.target}"]`) : null;
      setRect(el ? el.getBoundingClientRect() : null);
    };
    measure();
    const id = setTimeout(measure, 60); // espera a que la guía se abra o cierre
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(id);
      window.removeEventListener("resize", measure);
    };
  }, [open, step, current, guideOpen, setGuideOpen]);

  if (!open || !current) return null;
  const last = step === STEPS.length - 1;
  const pos = rect ? placeCard(rect, current.side) : null;
  const { Icon } = current;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      <div className="absolute inset-0" onClick={onClose} style={{ background: rect ? "transparent" : "rgb(0 0 0 / 0.4)" }} />
      {rect && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-lg ring-2 ring-primary transition-all"
          style={{ left: rect.left - 6, top: rect.top - 6, width: rect.width + 12, height: rect.height + 12, boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.4)" }}
        />
      )}
      <div
        className="absolute grid gap-3 rounded-xl border bg-card p-5 shadow-2xl"
        style={pos ? { left: pos.left, top: pos.top, width: WIDTH } : { left: "50%", top: "50%", width: WIDTH + 60, transform: "translate(-50%, -50%)" }}
      >
        <span className="grid size-10 place-items-center rounded-full bg-accent text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <h3 id="tour-title" className="text-base font-bold">{current.title[i]}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{current.body[i]}</p>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground tabular-nums">
            {step + 1} / {STEPS.length}
          </span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={onClose}>
              {tr("Saltar", "Skip")}
            </Button>
            {step > 0 && (
              <Button variant="secondary" size="sm" onClick={() => setStep((s) => s - 1)}>
                {tr("Anterior", "Back")}
              </Button>
            )}
            <Button size="sm" onClick={() => (last ? onClose() : setStep((s) => s + 1))}>
              {last ? tr("Empezar", "Get started") : tr("Siguiente", "Next")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
