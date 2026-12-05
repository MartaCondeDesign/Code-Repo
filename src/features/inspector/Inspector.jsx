import { Fragment, useEffect, useMemo, useState } from "react";
import { CornerDownRight, Download, Maximize2, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { alternateExplanation, codeLanguage } from "@/lib/explanations.js";
import { getFileExplanation, getFolderExplanation } from "@/lib/file-descriptions.js";
import { doesFor, subFor, whatFor } from "@/lib/map-data.js";
import { parseGithubRepo } from "@/lib/constants.js";
import { useI18n } from "@/lib/i18n.jsx";
import { cn } from "@/lib/utils";
import { useMap } from "@/state/map-store.jsx";
import { useRepoFile } from "@/hooks/use-repo-file.js";
import { getExt } from "@/features/tree/file-kind.jsx";
import { buildDesignSummary } from "@/lib/design-summary.js";
import { isComponentSource } from "@/lib/component-anatomy.js";
import { ComponentPreview } from "./ComponentPreview.jsx";
import { FileViewerDialog, downloadText } from "./FileViewerDialog.jsx";
import { PdfPreview } from "./PdfPreview.jsx";

/** Convierte **texto** en <strong> sin interpretar HTML. */
function RichText({ text }) {
  return String(text || "")
    .split(/(\*\*[^*]+\*\*)/g)
    .map((part, i) => (part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>));
}

function IconButton({ label, onClick, children }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-xs" aria-label={label} onClick={onClick}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function Block({ label, children }) {
  return (
    <div className="grid gap-1.5" data-readable>
      <span className="meta-label">{label}</span>
      <div className="text-reading text-foreground">{children}</div>
    </div>
  );
}

const IMAGE_EXT = new Set(["png", "jpg", "jpeg", "gif", "webp", "ico", "avif", "bmp"]);

/** Previsualización de recursos visuales: SVG inline o imagen servida por GitHub. */
function VisualPreview({ path, content, repoUrl }) {
  const { tr } = useI18n();
  const ext = getExt(path);
  let src = null;
  if (ext === "svg" && typeof content === "string" && content.includes("<svg")) {
    src = `data:image/svg+xml;utf8,${encodeURIComponent(content)}`;
  } else if (IMAGE_EXT.has(ext) || ext === "svg") {
    const gh = parseGithubRepo(repoUrl || "");
    if (gh) src = `https://raw.githubusercontent.com/${gh.owner}/${gh.repo}/HEAD/${path.split("/").map(encodeURIComponent).join("/")}`;
  }
  if (!src) return null;
  return (
    <div className="grid gap-1.5">
      <span className="meta-label">{tr("Previsualización", "Preview")}</span>
      <div className="grid min-h-32 place-items-center rounded-lg border bg-[repeating-conic-gradient(var(--muted)_0_25%,var(--card)_0_50%)] bg-[length:16px_16px] p-4">
        <img src={src} alt={path.split("/").pop()} className="max-h-40 max-w-full object-contain" loading="lazy" />
      </div>
    </div>
  );
}

function ExplanationActions({ level, onNext, onReset }) {
  const { tr } = useI18n();
  const exhausted = level >= 3;
  return (
    <div className="flex items-center gap-2">
      <Button variant="secondary" size="sm" onClick={onNext} disabled={exhausted}>
        {exhausted ? tr("Se me han acabado las ideas", "I have run out of ideas") : tr("Explícamelo de otra manera", "Explain it another way")}
      </Button>
      {level > 0 && (
        <IconButton label={tr("Volver a la explicación inicial", "Return to the first explanation")} onClick={onReset}>
          <RotateCcw />
        </IconButton>
      )}
    </div>
  );
}

function NodeExplanation({ node, level, setLevel, compact }) {
  const { lang, t, tr } = useI18n();
  return (
    <div className="grid gap-section">
      {level > 0 ? (
        <Block label={tr(`Explicación ${level} de 3`, `Explanation ${level} of 3`)}>{alternateExplanation(node, lang, level)}</Block>
      ) : (
        <>
          <Block label={compact ? node.title : t.what}>{whatFor(node, lang)}</Block>
          {!compact && node.does && <Block label={t.does}>{doesFor(node, lang)}</Block>}
        </>
      )}
      <ExplanationActions level={level} onNext={() => setLevel((l) => Math.min(3, l + 1))} onReset={() => setLevel(0)} />
    </div>
  );
}

export function Inspector({ token }) {
  const { lang, t, tr } = useI18n();
  const { data, selection, selectedNode, selectPath, clearSelection } = useMap();
  const [level, setLevel] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const { path, isFolder } = selection;
  const isFile = Boolean(path) && !isFolder && (data.files || []).includes(path);
  const content = useRepoFile({ path: isFile ? path : null, fileContents: data.fileContents, repoUrl: data.repoUrl, token });
  const fileName = path.split("/").pop();

  useEffect(() => setLevel(0), [selectedNode?.id, path]);
  const storybookUrl = useMemo(() => buildDesignSummary(data, lang).storybookUrl, [data, lang]);

  const layerLabel = selectedNode ? data.layers?.find((l) => l.id === selectedNode.layer)?.label : null;
  const typeLabel = isFile ? tr("Archivo del sistema de diseño", "Design system file") : isFolder ? tr("Carpeta del proyecto", "Project folder") : layerLabel;
  const title = isFile || isFolder ? fileName : selectedNode?.title;
  const lineCount = typeof content === "string" ? content.split("\n").length : null;
  // PDF e imágenes se ven en su previsualización: no tienen código que mostrar.
  const binaryPreview = isFile && (getExt(path) === "pdf" || IMAGE_EXT.has(getExt(path)));

  return (
    <aside aria-label={tr("Panel de información", "Information panel")} className="relative flex h-full min-w-0 flex-col bg-card">
      <div className="absolute top-3 right-3 z-10">
        <IconButton label={tr("Cerrar panel", "Close panel")} onClick={clearSelection}>
          <X />
        </IconButton>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
        {/* Cabecera */}
        <div className="grid gap-1 pr-8">
          <span className="meta-label">{t.information}</span>
          <h2 className={cn("text-lg leading-tight font-bold break-words", (isFile || isFolder) && "font-mono text-base")}>{title}</h2>
          {(isFile || isFolder) && <p className="font-mono text-caption break-all text-muted-foreground">{path}</p>}
          {!isFile && !isFolder && selectedNode && <p className="text-xs text-muted-foreground">{subFor(selectedNode, lang)}</p>}
          {typeLabel && <p className="text-xs font-medium text-muted-foreground">{typeLabel}</p>}
        </div>

        <Separator className="my-divider" />

        {isFile && (
          <div className="grid gap-section">
            <VisualPreview path={path} content={content} repoUrl={data.repoUrl} />
            {getExt(path) === "pdf" && <PdfPreview path={path} repoUrl={data.repoUrl} token={token} />}
            {isComponentSource(path, selectedNode) && (
              <ComponentPreview
                path={path}
                content={content}
                files={data.files}
                fileContents={data.fileContents}
                repoUrl={data.repoUrl}
                token={token}
                storybookUrl={storybookUrl}
              />
            )}
            <Block label={t.what}>
              <RichText text={getFileExplanation(path, lang, selectedNode, content)} />
            </Block>
            {!binaryPreview && (
              <div className="grid gap-block">
                <dl className="grid grid-cols-2 gap-block">
                  <div className="rounded-md border bg-background p-2.5">
                    <dt className="text-caption text-muted-foreground">{tr("Tipo / Lenguaje", "Type / Language")}</dt>
                    <dd className="text-sm font-semibold">{codeLanguage(path)}</dd>
                  </div>
                  <div className="rounded-md border bg-background p-2.5">
                    <dt className="text-caption text-muted-foreground">{tr("Líneas de código", "Code lines")}</dt>
                    <dd className="text-sm font-semibold tabular-nums">{lineCount ?? "—"}</dd>
                  </div>
                </dl>
                <div className="overflow-hidden rounded-lg border bg-background">
                  <div className="flex items-center justify-between gap-2 border-b bg-muted px-3 py-1.5 text-caption text-muted-foreground">
                    <span>
                      {codeLanguage(path)} · {lineCount == null ? "—" : `${lineCount} ${tr("líneas", "lines")}`}
                    </span>
                    {content != null && (
                      <span className="flex items-center gap-0.5">
                        <IconButton label={tr("Descargar archivo", "Download file")} onClick={() => downloadText(fileName, content)}>
                          <Download />
                        </IconButton>
                        <IconButton label={tr("Expandir a pantalla completa", "Expand to fullscreen")} onClick={() => setViewerOpen(true)}>
                          <Maximize2 />
                        </IconButton>
                      </span>
                    )}
                  </div>
                  {content != null ? (
                    <pre className="max-h-80 overflow-auto p-3 text-caption leading-relaxed">
                      <code>{content}</code>
                    </pre>
                  ) : (
                    <p className="p-3 text-xs text-muted-foreground">
                      {tr("La vista previa no está disponible para este archivo binario o de gran tamaño.", "Preview is unavailable for this binary or large file.")}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {isFolder && (
          <Block label={t.what}>
            <RichText text={getFolderExplanation(path, lang)} />
          </Block>
        )}

        {!isFile && !isFolder && selectedNode && (
          <div className="grid gap-section">
            {selectedNode.files?.length > 0 && (
              <div className="grid gap-1">
                {selectedNode.files.slice(0, 12).map((file) => (
                  <button
                    key={file}
                    type="button"
                    onClick={() => selectPath(file)}
                    className="flex items-start gap-1.5 rounded-md px-1.5 py-1 text-left font-mono text-caption break-all text-secondary-foreground hover:bg-accent"
                  >
                    <CornerDownRight className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
                    {file}
                  </button>
                ))}
                {selectedNode.files.length > 12 && (
                  <span className="px-1.5 text-caption text-muted-foreground">+{selectedNode.files.length - 12}</span>
                )}
              </div>
            )}
            <NodeExplanation node={selectedNode} level={level} setLevel={setLevel} />
          </div>
        )}

        {(isFile || isFolder) && selectedNode && (
          <>
            <Separator className="my-divider" />
            <div className="grid gap-section">
              <span className="meta-label">{t.relatedTo}</span>
              <NodeExplanation node={selectedNode} level={level} setLevel={setLevel} compact />
            </div>
          </>
        )}
      </div>

      {isFile && <FileViewerDialog open={viewerOpen} onOpenChange={setViewerOpen} path={path} content={content} />}
    </aside>
  );
}
