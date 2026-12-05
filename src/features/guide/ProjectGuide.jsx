import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, ChevronDown, ChevronLeft, ChevronRight, Folder, Maximize2, Minimize2, Pause, TriangleAlert, Volume2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { countCategories } from "@/lib/categories.js";
import { LIBRARY_GROUP_LABELS, LIBRARY_URLS, buildDesignSummary, buildOverviewText, folderPurpose, topLevelFolders } from "@/lib/design-summary.js";
import { MAX_CATEGORY_NODES } from "@/lib/constants.js";
import { useI18n } from "@/lib/i18n.jsx";
import { cn } from "@/lib/utils";
import { useMap } from "@/state/map-store.jsx";
import { FileKindIcon, FolderIcon } from "@/features/tree/file-kind.jsx";
import { useSpeech } from "./use-speech.js";

function ExternalLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-2 hover:underline">
      {children}
    </a>
  );
}

function InfoRow({ label, children }) {
  return (
    <p className="text-xs leading-relaxed" data-readable>
      <strong className="font-semibold">{label}: </strong>
      {children}
    </p>
  );
}

function LinkList({ names }) {
  return names.map((name, i) => (
    <span key={name}>
      {LIBRARY_URLS[name] ? <ExternalLink href={LIBRARY_URLS[name]}>{name}</ExternalLink> : name}
      {i < names.length - 1 ? ", " : ""}
    </span>
  ));
}

function MetricCards({ counts }) {
  const { lang, tr } = useI18n();
  const { category, setCategory } = useMap();
  return (
    <div data-tour="metrics" className="grid grid-cols-2 gap-2">
      {counts.map((c) => {
        const active = category === c.id;
        const tip = c.capped
          ? tr(`Hay más de ${MAX_CATEGORY_NODES} en este repositorio. El canvas muestra los primeros ${MAX_CATEGORY_NODES}.`, `This repository has more than ${MAX_CATEGORY_NODES}. The canvas shows the first ${MAX_CATEGORY_NODES}.`)
          : c.hint[lang];
        return (
          <Tooltip key={c.id}>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(active ? null : c.id)}
                className={cn(
                  "grid gap-0.5 rounded-lg border bg-card p-3 text-left transition-colors last:odd:col-span-2 hover:border-secondary-border hover:bg-accent/50",
                  active && "border-primary bg-accent"
                )}
              >
                <strong className="text-xl leading-none font-bold tabular-nums">
                  {c.count}
                  {c.capped && <span className="text-primary">+</span>}
                </strong>
                <span className="text-xs text-muted-foreground">{c.label[lang]}</span>
              </button>
            </TooltipTrigger>
            <TooltipContent>{tip}</TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}

function Overview({ summary, counts, text, repoUrl }) {
  const { lang, tr } = useI18n();
  const { data, selectPath } = useMap();
  const folders = useMemo(() => topLevelFolders(data.files, lang), [data.files, lang]);
  const ws = summary.workspace;
  const libGroups = Object.entries(summary.groups).filter(([, names]) => names.length);
  const hasInfo = summary.docsUrl || summary.externalAssets || libGroups.length || repoUrl || summary.storybookUrl || summary.figmaUrl || ws;

  return (
    <div className="grid gap-6">
      <div className="grid gap-1.5" data-readable>
        <strong className="text-sm">{summary.hasDesignSystem ? tr("Sistema de diseño detectado", "Design system detected") : tr("Base visual detectada", "Visual foundation detected")}</strong>
        <p className="text-reading text-muted-foreground">{text}</p>
      </div>

      <div className="grid gap-2">
        <span className="meta-label">{tr("Número de archivos", "Number of files")}</span>
        <MetricCards counts={counts} />
      </div>

      <div className="grid gap-2">
        <span className="meta-label">{tr("Información", "Information")}</span>
        <div className="grid gap-1.5">
          {summary.docsUrl && (
            <InfoRow label={tr("Documentación", "Documentation")}>
              <ExternalLink href={summary.docsUrl}>{tr("Ver documentación", "View documentation")}</ExternalLink>
            </InfoRow>
          )}
          {ws && ws.packages > 0 && (
            <InfoRow label="Monorepo">
              {[ws.packageManager !== "unknown" && ws.packageManager, ...ws.orchestrators].filter(Boolean).join(" · ")}
              {` · ${ws.packages} ${tr("paquetes", "packages")}`}
              {ws.designSystemPackage ? ` · ${tr("DS en", "DS in")} ${ws.designSystemPackage}` : ""}
            </InfoRow>
          )}
          {summary.externalAssets && (
            <InfoRow label="Assets">
              <LinkList names={[summary.externalAssets]} />
            </InfoRow>
          )}
          {libGroups.map(([group, names]) => (
            <InfoRow key={group} label={LIBRARY_GROUP_LABELS[group][lang]}>
              <LinkList names={names} />
            </InfoRow>
          ))}
          {repoUrl && (
            <InfoRow label="GitHub">
              <ExternalLink href={repoUrl}>{tr("Ver repositorio", "View repository")}</ExternalLink>
            </InfoRow>
          )}
          {summary.storybookUrl && (
            <InfoRow label="Storybook">
              <ExternalLink href={summary.storybookUrl}>{tr("Ver Storybook", "See Storybook")}</ExternalLink>
            </InfoRow>
          )}
          {summary.figmaUrl && (
            <InfoRow label="Figma">
              <ExternalLink href={summary.figmaUrl}>{tr("Ver Figma", "See Figma")}</ExternalLink>
            </InfoRow>
          )}
          {!hasInfo && <p className="text-xs text-muted-foreground italic">{tr("No se detectaron librerías externas.", "No external libraries detected.")}</p>}
        </div>
      </div>

      <div className="grid gap-2">
        <span className="meta-label">{tr("Estructura principal", "Main structure")}</span>
        <div className="grid grid-cols-2 gap-2">
          {folders.slice(0, 12).map(([name, count]) => {
            const isRoot = name === "raíz" || name === "root";
            return (
              <button
                key={name}
                type="button"
                disabled={isRoot}
                onClick={() => selectPath(name, true)}
                className="grid gap-1 rounded-lg border bg-card p-2.5 text-left transition-colors enabled:hover:bg-accent/50"
                data-readable
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5 text-xs font-semibold">
                    <Folder className="size-3.5 shrink-0 text-amber-500" aria-hidden="true" />
                    <span className="truncate">{name}</span>
                  </span>
                  <span className="text-xs font-bold tabular-nums">{count}</span>
                </span>
                <small className="text-caption leading-snug text-muted-foreground">{folderPurpose(name, lang)}</small>
              </button>
            );
          })}
        </div>
      </div>

      <Collapsible className="rounded-r-md border-l-4 border-primary bg-muted/60 px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-xs font-semibold">
            <TriangleAlert className="size-3.5 text-amber-600" aria-hidden="true" />
            {tr("Aviso importante", "Important notice")}
          </span>
          <CollapsibleTrigger asChild>
            <Button variant="link" size="sm" className="h-auto px-0 text-xs">
              {tr("Ver más", "See more")}
            </Button>
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent className="grid gap-1.5 pt-2 text-xs leading-relaxed text-muted-foreground">
          <p>{tr("Puede que no se mencionen todos los componentes o detalles del design system: cada proyecto es distinto.", "Some components or design system details might not be mentioned: every project is different.")}</p>
          <p>{tr("La detección busca nomenclatura genérica; si un DS usa una estructura o nombres poco habituales, costará más encontrarlos.", "Detection looks for generic naming; if a DS uses an unusual structure or names, it will be harder to find.")}</p>
          <p>{tr("Úsalo como punto de partida. Se recomienda siempre una auditoría: no es una fuente de verdad infalible.", "Use it as a starting point. A manual audit is always recommended: this is not an infallible source of truth.")}</p>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

function SectionPicker({ options, onPick }) {
  const { tr } = useI18n();
  const { data, selection } = useMap();
  const [open, setOpen] = useState(false);
  const files = data.files || [];
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="w-full justify-between font-normal">
          <span className="truncate font-mono text-xs">{selection.path || tr("Elegir una parte del repositorio", "Choose a part of the repository")}</span>
          <ChevronDown className="opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-0">
        <Command>
          <CommandInput placeholder={tr("Buscar una parte…", "Search a section…")} />
          <CommandList className="max-h-64">
            <CommandEmpty>{tr("Sin resultados", "No results")}</CommandEmpty>
            {options.map((p) => (
              <CommandItem key={p} value={p} onSelect={() => { onPick(p); setOpen(false); }}>
                {files.includes(p) ? <FileKindIcon path={p} /> : <FolderIcon />}
                <span className="truncate font-mono text-xs">{p}</span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export function ProjectGuide({ open, onOpenChange, repoUrl }) {
  const { lang, tr } = useI18n();
  const { data, selection, selectPath } = useMap();
  const [mode, setMode] = useState("overview");
  const [expanded, setExpanded] = useState(false);
  const speech = useSpeech(lang);
  const autoNext = useRef(false);

  const summary = useMemo(() => buildDesignSummary(data, lang), [data, lang]);
  const counts = useMemo(() => countCategories(data), [data]);
  const overviewText = useMemo(() => buildOverviewText(data, summary, counts, lang), [data, summary, counts, lang]);

  const sections = useMemo(() => {
    const paths = new Set();
    for (const file of data.files || []) {
      const parts = file.split("/");
      parts.forEach((_, i) => paths.add(parts.slice(0, i + 1).join("/")));
    }
    return [...paths].sort((a, b) => a.split("/").length - b.split("/").length || a.localeCompare(b)).slice(0, 300);
  }, [data.files]);

  const sectionText = useMemo(() => {
    const p = selection.path;
    if (!p) return "";
    const matches = (data.nodes || []).filter((n) => n.files?.some((f) => f === p || f.startsWith(`${p}/`)));
    const detail = matches.map((n) => `${n.title}: ${lang === "es" ? n.what : n.what_en || n.what}`).join(" ");
    return lang === "es"
      ? `${p} contiene ${matches.length || "varios"} elementos visuales relacionados. ${detail || "Selecciona un archivo relacionado para ver su tarjeta en el mapa."}`
      : `${p} contains ${matches.length || "several"} related visual elements. ${detail || "Select a related file to see its card on the map."}`;
  }, [data.nodes, selection.path, lang]);

  const text = mode === "overview" ? overviewText : sectionText;
  const index = sections.indexOf(selection.path);
  const goTo = (p) => p && selectPath(p);

  // Lectura continua: al terminar una sección, pasa a la siguiente y la lee.
  useEffect(() => {
    if (!autoNext.current || mode !== "section" || !sectionText) return;
    autoNext.current = false;
    speech.speak(sectionText, onSectionEnd);
  }, [sectionText]); // eslint-disable-line react-hooks/exhaustive-deps

  // La lectura termina más tarde: se leen los valores actuales desde una ref.
  const latest = useRef({});
  latest.current = { mode, sections, path: selection.path, selectPath };
  function onSectionEnd() {
    const { mode: m, sections: list, path, selectPath: go } = latest.current;
    if (m !== "section") return;
    const i = list.indexOf(path);
    if (i >= 0 && i < list.length - 1) {
      autoNext.current = true;
      go(list[i + 1]);
    }
  }

  useEffect(() => {
    if (!open) speech.stop();
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button data-tour="guide-fab" size="icon-lg" className="fixed right-5 bottom-12 z-30 rounded-full shadow-lg" onClick={() => onOpenChange(true)} aria-label={tr("Abrir guía del proyecto", "Open project guide")}>
            <BookOpen />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left">{tr("Abrir guía del proyecto", "Open project guide")}</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Card
      role="dialog"
      aria-label={tr("Guía del proyecto", "Project guide")}
      className={cn(
        "fixed right-5 bottom-12 z-30 flex w-[min(420px,calc(100vw-2.5rem))] flex-col gap-0 overflow-hidden py-0 shadow-2xl",
        expanded ? "h-[calc(100vh-7rem)]" : "max-h-[min(640px,calc(100vh-7rem))]"
      )}
    >
      <div className="flex items-start justify-between gap-2 border-b px-4 pt-3.5 pb-3">
        <div className="grid gap-0.5">
          <span className="meta-label">Project guide</span>
          <h2 className="text-sm leading-snug font-bold">{tr("¿Quieres que te guíe por tu proyecto?", "Would you like a tour of your project?")}</h2>
        </div>
        <div className="flex shrink-0 items-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-xs" onClick={() => setExpanded((v) => !v)} aria-label={expanded ? tr("Reducir alto", "Reduce height") : tr("Expandir verticalmente", "Expand vertically")}>
                {expanded ? <Minimize2 /> : <Maximize2 />}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{expanded ? tr("Reducir alto", "Reduce height") : tr("Expandir verticalmente", "Expand vertically")}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-xs" onClick={() => onOpenChange(false)} aria-label={tr("Cerrar guía", "Close guide")}>
                <X />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{tr("Cerrar guía", "Close guide")}</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="flex items-center gap-2 border-b px-4 py-2">
        <Tabs value={mode} onValueChange={(v) => { speech.stop(); setMode(v); }} className="flex-1">
          <TabsList className="h-8 w-full">
            <TabsTrigger value="overview" className="text-xs">{tr("Vista general", "Overview")}</TabsTrigger>
            <TabsTrigger value="section" className="text-xs">{tr("Sección por sección", "Section by section")}</TabsTrigger>
          </TabsList>
        </Tabs>
        {speech.supported && (
          <div className="flex items-center">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={speech.speaking ? "default" : "secondary"}
                  size="icon-sm"
                  className="rounded-r-none"
                  aria-label={speech.speaking ? tr("Pausar lectura", "Pause reading") : tr("Escuchar", "Listen")}
                  onClick={() => (speech.speaking ? speech.stop() : speech.speak(text, mode === "section" ? onSectionEnd : undefined))}
                  disabled={!text}
                >
                  {speech.speaking ? <Pause /> : <Volume2 />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{speech.speaking ? tr("Pausar lectura", "Pause reading") : tr(`Escuchar con ${speech.persona === "alex" ? "Alex" : "Sam"}`, `Listen with ${speech.persona === "alex" ? "Alex" : "Sam"}`)}</TooltipContent>
            </Tooltip>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon-sm" className="w-6 rounded-l-none border-l-0" aria-label={tr("Elegir voz", "Choose voice")}>
                  <ChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuRadioGroup value={speech.persona} onValueChange={speech.setPersona}>
                  <DropdownMenuRadioItem value="alex">Alex</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="sam">Sam</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {mode === "overview" ? (
          <Overview summary={summary} counts={counts} text={overviewText} repoUrl={repoUrl} />
        ) : (
          <div className="grid gap-4">
            <SectionPicker options={sections} onPick={goTo} />
            <p className="text-reading text-muted-foreground" data-readable>
              {sectionText || tr("Selecciona una carpeta o archivo en el árbol o en la lista.", "Select a folder or file in the tree or in the list.")}
            </p>
            <div className="flex items-center justify-between gap-2">
              <Button variant="secondary" size="sm" disabled={index <= 0} onClick={() => goTo(sections[index - 1])}>
                <ChevronLeft />
                {tr("Anterior", "Previous")}
              </Button>
              {index >= 0 && <span className="text-xs text-muted-foreground tabular-nums">{index + 1} / {sections.length}</span>}
              <Button variant="secondary" size="sm" disabled={index < 0 ? !sections.length : index >= sections.length - 1} onClick={() => goTo(sections[index + 1] ?? sections[0])}>
                {tr("Siguiente", "Next")}
                <ChevronRight />
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
