import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, ListFilter, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { MAX_TREE_RESULTS, TREE_COLLAPSE_THRESHOLD } from "@/lib/constants.js";
import { useI18n } from "@/lib/i18n.jsx";
import { cn } from "@/lib/utils";
import { useMap } from "@/state/map-store.jsx";
import { FILTER_CATEGORIES, FileKindIcon, FolderIcon, getExt } from "./file-kind.jsx";

function normalize(value = "") {
  return value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function ancestors(path) {
  const parts = path.split("/");
  return parts.slice(0, -1).map((_, i) => parts.slice(0, i + 1).join("/"));
}

/** Árbol a partir de la lista plana de rutas. Carpetas primero, después archivos. */
function buildTree(files) {
  const root = { path: "", children: new Map() };
  for (const filePath of files) {
    let cursor = root;
    const parts = filePath.split("/");
    parts.forEach((name, i) => {
      if (!cursor.children.has(name)) {
        cursor.children.set(name, { name, path: parts.slice(0, i + 1).join("/"), file: i === parts.length - 1, children: new Map() });
      }
      cursor = cursor.children.get(name);
    });
  }
  const sortRec = (node) => {
    node.sorted = [...node.children.values()].sort((a, b) => (a.file !== b.file ? (a.file ? 1 : -1) : a.name.localeCompare(b.name)));
    node.sorted.forEach(sortRec);
  };
  sortRec(root);
  return root;
}

function TypeFilter({ value, onChange }) {
  const { lang, tr } = useI18n();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase().replace(/^\./, "");
  const known = FILTER_CATEGORIES.flatMap((c) => c.exts);
  const apply = (ext) => {
    onChange(value === ext ? "" : ext);
    setOpen(false);
    setSearch("");
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button variant={value ? "secondary" : "ghost"} size="icon-xs" aria-label={tr("Filtrar por tipo", "Filter by type")}>
              <ListFilter />
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>{value ? `${tr("Filtro", "Filter")}: ${value === "folder" ? tr("carpetas", "folders") : `.${value}`}` : tr("Filtrar por tipo", "Filter by type")}</TooltipContent>
      </Tooltip>
      <PopoverContent align="end" className="w-64 p-0">
        <Command>
          <CommandInput
            value={search}
            onValueChange={setSearch}
            placeholder={tr("Buscar o escribir extensión…", "Search or type extension…")}
            onKeyDown={(e) => {
              if (e.key === "Enter" && term && !known.includes(term)) apply(term);
            }}
          />
          <CommandList className="max-h-72">
            <CommandEmpty>{tr("Sin resultados", "No results")}</CommandEmpty>
            {term && !known.includes(term) && (
              <CommandGroup>
                <CommandItem value={`custom-${term}`} onSelect={() => apply(term)}>
                  {tr(`Usar ".${term}" como filtro`, `Use ".${term}" as filter`)}
                </CommandItem>
              </CommandGroup>
            )}
            {FILTER_CATEGORIES.map((cat) => (
              <CommandGroup key={cat.id} heading={cat.label[lang]}>
                {cat.exts.map((ext) => (
                  <CommandItem key={ext} value={`${cat.label[lang]} ${ext}`} onSelect={() => apply(ext)} data-checked={value === ext}>
                    {ext === "folder" ? <FolderIcon /> : <FileKindIcon path={`f.${ext}`} />}
                    <span className="flex-1">{ext === "folder" ? tr("Todas las carpetas", "All folders") : `.${ext}`}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function TreeRow({ item, depth, open, active, highlighted, onToggle, onSelect }) {
  const isFolder = !item.file;
  return (
    <button
      type="button"
      data-path={item.path}
      title={item.path}
      onClick={() => {
        if (isFolder) onToggle(item.path);
        onSelect(item.path, isFolder);
      }}
      style={{ paddingLeft: 8 + depth * 14 }}
      aria-expanded={isFolder ? open : undefined}
      aria-current={active ? "true" : undefined}
      className={cn(
        "text-reading flex min-h-7 w-full items-center gap-1.5 border-l-2 border-transparent py-1 pr-2 text-left hover:bg-muted",
        highlighted && "border-primary bg-accent/60",
        active && "bg-accent font-semibold text-accent-foreground"
      )}
      data-readable
    >
      <ChevronRight aria-hidden="true" className={cn("size-3 shrink-0 text-muted-foreground transition-transform", !isFolder && "invisible", open && "rotate-90")} />
      {isFolder ? <FolderIcon open={open} /> : <FileKindIcon path={item.path} />}
      <span className="min-w-0 truncate">{item.name}</span>
    </button>
  );
}

function SearchResult({ path, isFolder, onSelect }) {
  return (
    <button type="button" onClick={() => onSelect(path, isFolder)} className="flex w-full items-start gap-2 px-3 py-1.5 text-left hover:bg-muted" data-readable>
      {isFolder ? <FolderIcon className="mt-0.5" /> : <FileKindIcon path={path} className="mt-0.5" />}
      <span className="grid min-w-0">
        <strong className="text-reading truncate font-semibold">{path.split("/").pop()}</strong>
        <small className="truncate text-caption text-muted-foreground">{path}</small>
      </span>
    </button>
  );
}

export function RepoTree() {
  const { tr } = useI18n();
  const { data, selection, selectPath, categoryPaths } = useMap();
  const files = data.files || [];
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [expanded, setExpanded] = useState(() => new Set());
  const scrollRef = useRef(null);

  const tree = useMemo(() => buildTree(files), [files]);
  const folderPaths = useMemo(() => {
    const set = new Set();
    files.forEach((f) => ancestors(f).forEach((a) => set.add(a)));
    return [...set].sort();
  }, [files]);

  // Repos pequeños: primer nivel abierto. Repos grandes: todo contraído.
  useEffect(() => {
    setExpanded(files.length < TREE_COLLAPSE_THRESHOLD ? new Set(tree.sorted.filter((n) => !n.file).map((n) => n.path)) : new Set());
    setQuery("");
    setTypeFilter("");
  }, [tree, files.length]);

  // La selección (desde canvas, guía o búsqueda) abre las carpetas necesarias.
  useEffect(() => {
    if (!selection.path) return;
    setExpanded((prev) => {
      const next = new Set(prev);
      ancestors(selection.path).forEach((a) => next.add(a));
      return next;
    });
  }, [selection.path, selection.focusKey]);

  // Al activar una categoría, se abren las carpetas de los archivos señalados (si son pocos).
  useEffect(() => {
    if (!categoryPaths.size || categoryPaths.size > 60) return;
    setExpanded((prev) => {
      const next = new Set(prev);
      categoryPaths.forEach((p) => ancestors(p).forEach((a) => next.add(a)));
      return next;
    });
  }, [categoryPaths]);

  useEffect(() => {
    if (!selection.path) return;
    const id = requestAnimationFrame(() => {
      const row = scrollRef.current?.querySelector(`[data-path="${CSS.escape(selection.path)}"]`);
      row?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    return () => cancelAnimationFrame(id);
  }, [selection.path, selection.focusKey, expanded]);

  const visibleRows = useMemo(() => {
    const rows = [];
    const walk = (node, depth) => {
      for (const child of node.sorted) {
        const open = expanded.has(child.path);
        rows.push({ item: child, depth, open });
        if (!child.file && open) walk(child, depth + 1);
      }
    };
    walk(tree, 0);
    return rows;
  }, [tree, expanded]);

  // Búsqueda: solo coincidencia directa de texto en la ruta (regla 23).
  const results = useMemo(() => {
    const term = normalize(query.trim());
    if (!term && !typeFilter) return null;
    let matchedFiles = files;
    let matchedFolders = folderPaths;
    if (term) {
      matchedFiles = matchedFiles.filter((p) => normalize(p).includes(term));
      matchedFolders = matchedFolders.filter((p) => normalize(p.split("/").pop()).includes(term));
    }
    if (typeFilter === "folder") matchedFiles = [];
    else if (typeFilter) {
      matchedFiles = matchedFiles.filter((p) => getExt(p) === typeFilter);
      matchedFolders = [];
    }
    const total = matchedFiles.length + matchedFolders.length;
    const folders = matchedFolders.slice(0, Math.min(20, MAX_TREE_RESULTS));
    return { folders, files: matchedFiles.slice(0, MAX_TREE_RESULTS - folders.length), total };
  }, [files, folderPaths, query, typeFilter]);

  const toggle = (path) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(path) ? next.delete(path) : next.add(path);
      return next;
    });

  // Elegir un resultado limpia la búsqueda y vuelve al árbol (regla 17).
  const pickResult = (path, isFolder) => {
    setQuery("");
    setTypeFilter("");
    selectPath(path, isFolder);
  };

  return (
    <aside data-tour="tree" aria-label={tr("Árbol del repositorio", "Repository tree")} className="flex h-full min-w-0 flex-col bg-card">
      <div className="flex items-start justify-between gap-2 px-4 pt-4 pb-3">
        <div className="min-w-0">
          <span className="meta-label">{tr("Repositorio", "Repository")}</span>
          <h2 className="truncate text-sm font-bold">{data.repoName || "project"}</h2>
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge variant="outline" tabIndex={0} className="shrink-0 tabular-nums">
              {files.length}
            </Badge>
          </TooltipTrigger>
          <TooltipContent>{tr("Número total de archivos en el repositorio", "Total number of files in the repository")}</TooltipContent>
        </Tooltip>
      </div>

      <div className="px-3 pb-2">
        <div className="relative flex items-center">
          <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr("Buscar archivo…", "Search file…")}
            aria-label={tr("Buscar en el repositorio", "Search repository")}
            className="h-8 w-full rounded-md border border-input bg-background pr-16 pl-8 text-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-accent [&::-webkit-search-cancel-button]:hidden"
          />
          <div className="absolute right-1 flex items-center gap-0.5">
            {(query || typeFilter) && (
              <Button variant="ghost" size="icon-xs" aria-label={tr("Limpiar búsqueda y filtro", "Clear search and filter")} onClick={() => { setQuery(""); setTypeFilter(""); }}>
                <X />
              </Button>
            )}
            <TypeFilter value={typeFilter} onChange={setTypeFilter} />
          </div>
        </div>
        {typeFilter && (
          <Badge variant="secondary" className="mt-2 gap-1 border-secondary-border">
            {typeFilter === "folder" ? tr("Carpetas", "Folders") : `.${typeFilter}`}
            <button type="button" aria-label={tr("Quitar filtro", "Clear filter")} onClick={() => setTypeFilter("")}>
              <X className="size-3" />
            </button>
          </Badge>
        )}
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto pb-4">
        {results ? (
          <div>
            {results.folders.map((p) => <SearchResult key={`d-${p}`} path={p} isFolder onSelect={pickResult} />)}
            {results.files.map((p) => <SearchResult key={`f-${p}`} path={p} isFolder={false} onSelect={pickResult} />)}
            {results.total > results.folders.length + results.files.length && (
              <p className="px-3 py-2 text-caption text-muted-foreground">
                {tr(`Mostrando ${results.folders.length + results.files.length} de ${results.total} resultados…`, `Showing ${results.folders.length + results.files.length} of ${results.total} results…`)}
              </p>
            )}
            {results.total === 0 && (
              <div className="grid justify-items-center gap-1 px-6 py-10 text-center">
                <Search className="size-5 text-muted-foreground" aria-hidden="true" />
                <strong className="text-sm">{tr("Sin resultados", "No results")}</strong>
                <span className="text-xs text-muted-foreground">{tr("No encontramos archivos que coincidan.", "No matching files found.")}</span>
              </div>
            )}
          </div>
        ) : files.length === 0 ? (
          <p className="px-4 py-6 text-xs text-muted-foreground">{tr("Introduce un repositorio de GitHub para explorar su árbol completo.", "Enter a GitHub repository to explore its complete tree.")}</p>
        ) : (
          visibleRows.map(({ item, depth, open }) => (
            <TreeRow
              key={item.path}
              item={item}
              depth={depth}
              open={open}
              active={selection.path === item.path}
              highlighted={categoryPaths.has(item.path)}
              onToggle={toggle}
              onSelect={selectPath}
            />
          ))
        )}
      </div>
    </aside>
  );
}
