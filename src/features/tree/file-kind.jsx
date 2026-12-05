import { File, FileCode2, FileImage, FileText, Folder, FolderOpen, Palette, Settings2, Shapes } from "lucide-react";
import { cn } from "@/lib/utils";

export function getExt(path = "") {
  const name = path.split("/").pop() || "";
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

const KINDS = {
  svg: { Icon: Shapes, className: "text-violet-600" },
  image: { Icon: FileImage, className: "text-cyan-600" },
  doc: { Icon: FileText, className: "text-muted-foreground" },
  code: { Icon: FileCode2, className: "text-primary" },
  config: { Icon: Settings2, className: "text-amber-600" },
  style: { Icon: Palette, className: "text-pink-600" },
  file: { Icon: File, className: "text-muted-foreground" },
};

export function fileKind(path) {
  const ext = getExt(path);
  if (ext === "svg") return "svg";
  if (["png", "jpg", "jpeg", "gif", "webp", "ico", "avif", "bmp"].includes(ext)) return "image";
  if (["md", "mdx", "txt", "rst"].includes(ext)) return "doc";
  if (["ts", "tsx", "js", "jsx", "mjs", "cjs", "vue", "svelte", "html", "py", "rb", "go", "php", "erb"].includes(ext)) return "code";
  if (["json", "yaml", "yml", "toml", "env", "lock", "ini"].includes(ext)) return "config";
  if (["css", "scss", "sass", "less", "styl"].includes(ext)) return "style";
  return "file";
}

export function FileKindIcon({ path, className }) {
  const { Icon, className: tone } = KINDS[fileKind(path)];
  return <Icon aria-hidden="true" className={cn("size-3.5 shrink-0", tone, className)} />;
}

export function FolderIcon({ open, className }) {
  const Icon = open ? FolderOpen : Folder;
  return <Icon aria-hidden="true" className={cn("size-3.5 shrink-0 text-amber-500", className)} />;
}

/** Categorías del filtro por tipo del árbol. */
export const FILTER_CATEGORIES = [
  { id: "folder", label: { es: "Carpetas", en: "Folders" }, exts: ["folder"] },
  { id: "style", label: { es: "Estilos", en: "Styles" }, exts: ["css", "scss", "sass", "less", "styl"] },
  { id: "assets", label: { es: "Assets", en: "Assets" }, exts: ["svg", "png", "jpg", "jpeg", "gif", "webp", "ico", "avif"] },
  { id: "doc", label: { es: "Documentación", en: "Documentation" }, exts: ["md", "mdx", "txt", "pdf", "rst"] },
  { id: "template", label: { es: "Plantillas y UI", en: "Templates & UI" }, exts: ["html", "vue", "svelte", "astro", "hbs", "ejs", "erb", "haml"] },
  { id: "code", label: { es: "Código", en: "Code" }, exts: ["ts", "tsx", "js", "jsx", "mjs", "cjs", "py", "go", "rb", "java", "php", "swift", "kt"] },
  { id: "config", label: { es: "Configuración", en: "Config" }, exts: ["json", "yaml", "yml", "toml", "env", "lock", "ini"] },
];
