import { useMemo, useRef, useState } from "react";
import { ChevronDown, KeyRound, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DESIGN_REPOS, DEFAULT_SAVED_REPOS, STORAGE_KEYS, repoDisplayName, requiresToken } from "@/lib/constants.js";
import { useLocalStorage } from "@/hooks/use-local-storage.js";
import { useI18n } from "@/lib/i18n.jsx";
import { cn } from "@/lib/utils";

const asRepoList = (value) =>
  Array.isArray(value) ? value.filter((r) => r && typeof r.url === "string" && typeof r.name === "string") : DEFAULT_SAVED_REPOS;

function IconAction({ label, onClick, active, children }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={label}
          aria-pressed={active}
          className={cn("text-muted-foreground", active && "text-primary")}
          onPointerDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * Campo de URL + desplegable con guardados, búsquedas recientes y
 * 25 design systems abiertos. Escribir filtra las tres listas.
 */
export function RepoSearch({ value, onChange, onSubmit, recent, busy, onRequestToken }) {
  const { tr, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useLocalStorage(STORAGE_KEYS.saved, DEFAULT_SAVED_REPOS, asRepoList);
  const inputRef = useRef(null);

  const query = value.trim().toLowerCase();
  const filtered = useMemo(() => {
    const hit = (text) => !query || text.toLowerCase().includes(query);
    return {
      saved: saved.filter((r) => hit(r.url) || hit(r.name)),
      recent: recent.filter((url) => hit(url)),
      design: DESIGN_REPOS.filter((r) => hit(r.url) || hit(r.name)),
    };
  }, [query, saved, recent]);

  const isSaved = (url) => saved.some((r) => r.url === url);
  const toggleSaved = (name, url) =>
    setSaved((prev) => (prev.some((r) => r.url === url) ? prev.filter((r) => r.url !== url) : [...prev, { name, url, requiresToken: requiresToken(url) }]));

  const pick = (url) => {
    onChange(url);
    setOpen(false);
    onSubmit(url);
  };

  const renderItem = (name, url, keyPrefix) => {
    const savedNow = isSaved(url);
    return (
      <CommandItem key={`${keyPrefix}-${url}`} value={`${keyPrefix}-${url}`} onSelect={() => pick(url)} className="group gap-1">
        <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
        {requiresToken(url) && (
          <IconAction label={tr("Configurar token", "Configure token")} onClick={() => { onChange(url); setOpen(false); onRequestToken(url); }}>
            <KeyRound />
          </IconAction>
        )}
        <IconAction
          label={savedNow ? tr("Quitar de guardados", "Remove from saved") : tr("Guardar repositorio", "Save repository")}
          active={savedNow}
          onClick={() => toggleSaved(name, url)}
        >
          <Star className={cn(savedNow && "fill-current")} />
        </IconAction>
      </CommandItem>
    );
  };

  const hasAny = filtered.saved.length || filtered.recent.length || filtered.design.length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Command shouldFilter={false} className="h-auto min-w-0 flex-1 overflow-visible rounded-none bg-transparent">
        <PopoverAnchor asChild>
          <div data-tour="repo-input" className="relative flex min-w-0 flex-1 items-center">
            <input
              ref={inputRef}
              value={value}
              spellCheck={false}
              placeholder={t.repoPlaceholder}
              aria-label={t.repoPlaceholder}
              onChange={(e) => {
                onChange(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  setOpen(false);
                  onSubmit(value);
                }
                if (e.key === "Escape") setOpen(false);
              }}
              className="h-9 w-full min-w-0 rounded-md border border-input bg-background pr-24 pl-3 font-mono text-xs outline-none transition-[box-shadow,border-color] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-accent"
            />
            <div className="absolute right-1 flex items-center gap-0.5">
              {value && (
                <IconAction label={tr("Limpiar", "Clear")} onClick={() => { onChange(""); inputRef.current?.focus(); }}>
                  <X />
                </IconAction>
              )}
              {requiresToken(value) && (
                <IconAction label={tr("Modificar token", "Modify token")} onClick={() => onRequestToken(value)}>
                  <KeyRound />
                </IconAction>
              )}
              <span data-tour="repo-menu">
                <IconAction label={tr("Elegir repositorio", "Choose repository")} active={open} onClick={() => setOpen((v) => !v)}>
                  <ChevronDown className={cn("transition-transform", open && "rotate-180")} />
                </IconAction>
              </span>
            </div>
          </div>
        </PopoverAnchor>
        <PopoverContent
          align="start"
          className="w-[var(--radix-popover-trigger-width)] p-0"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (inputRef.current?.parentElement?.contains(e.target)) e.preventDefault();
          }}
        >
          <CommandList className="max-h-72">
            {!hasAny && <CommandEmpty>{tr("No encontramos repositorios que coincidan con tu búsqueda.", "No repositories matched your search.")}</CommandEmpty>}
            {filtered.saved.length > 0 && (
              <CommandGroup heading={tr("Guardados", "Saved")}>
                {filtered.saved.map((r) => renderItem(r.name, r.url, "saved"))}
              </CommandGroup>
            )}
            {filtered.saved.length > 0 && (filtered.recent.length > 0 || filtered.design.length > 0) && <CommandSeparator />}
            {filtered.recent.length > 0 && (
              <CommandGroup heading={tr("Búsquedas recientes", "Recent searches")}>
                {filtered.recent.map((url) => renderItem(repoDisplayName(url), url, "recent"))}
              </CommandGroup>
            )}
            {filtered.recent.length > 0 && filtered.design.length > 0 && <CommandSeparator />}
            {filtered.design.length > 0 && (
              <CommandGroup heading={tr("Design Systems Open Source", "Open Source Design Systems")}>
                {filtered.design.map((r) => renderItem(r.name, r.url, "design"))}
              </CommandGroup>
            )}
          </CommandList>
        </PopoverContent>
      </Command>
      <Button data-tour="repo-submit" onClick={() => { setOpen(false); onSubmit(value); }} disabled={busy || !value.trim()} aria-busy={busy}>
        {t.repoButton}
      </Button>
    </Popover>
  );
}
