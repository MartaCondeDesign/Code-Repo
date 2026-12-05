import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseGithubRepo } from "@/lib/constants.js";
import { useI18n } from "@/lib/i18n.jsx";
import { githubFileRequest } from "@/hooks/use-repo-file.js";

/**
 * Previsualiza un PDF del repositorio. El navegador lo pide directamente a
 * GitHub (con el token, si lo hay, que nunca sale de este navegador) y
 * lo muestra con el visor de PDF del propio navegador. Nada pasa por nuestro
 * servidor (ADR-0002).
 */
export function PdfPreview({ path, repoUrl, token }) {
  const { tr } = useI18n();
  const gh = parseGithubRepo(repoUrl || "");
  const [state, setState] = useState({ status: "idle", url: null });
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const githubUrl = gh ? `https://github.com/${gh.owner}/${gh.repo}/blob/HEAD/${encodedPath}` : null;

  useEffect(() => {
    if (!gh) return undefined;
    const controller = new AbortController();
    let objectUrl = null;
    setState({ status: "loading", url: null });
    const request = githubFileRequest(repoUrl, path, token);
    fetch(request.url, { ...request.init, signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.arrayBuffer();
      })
      .then((buffer) => {
        objectUrl = URL.createObjectURL(new Blob([buffer], { type: "application/pdf" }));
        setState({ status: "ready", url: objectUrl });
      })
      .catch((error) => {
        if (error.name !== "AbortError") setState({ status: "error", url: null });
      });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [gh?.owner, gh?.repo, encodedPath, token]);

  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="meta-label">{tr("Previsualización", "Preview")}</span>
        {state.url && (
          <Button asChild variant="ghost" size="xs">
            <a href={state.url} target="_blank" rel="noreferrer">
              <ExternalLink />
              {tr("Abrir en otra pestaña", "Open in a new tab")}
            </a>
          </Button>
        )}
      </div>
      {state.status === "ready" ? (
        <iframe title={path.split("/").pop()} src={state.url} className="h-96 w-full rounded-lg border bg-background" />
      ) : (
        <div className="grid min-h-32 place-items-center gap-2 rounded-lg border bg-muted p-4 text-center">
          <p className="text-xs text-muted-foreground">
            {!gh
              ? tr("La vista previa de PDF necesita un repositorio de GitHub.", "PDF preview needs a GitHub repository.")
              : state.status === "error"
                ? tr("No se ha podido cargar el PDF.", "The PDF could not be loaded.")
                : tr("Cargando PDF…", "Loading PDF…")}
          </p>
          {githubUrl && state.status === "error" && (
            <Button asChild variant="secondary" size="sm">
              <a href={githubUrl} target="_blank" rel="noreferrer">
                {tr("Ver en GitHub", "View on GitHub")}
              </a>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
