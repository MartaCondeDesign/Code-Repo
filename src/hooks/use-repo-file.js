import { useEffect, useState } from "react";
import { parseGithubRepo } from "@/lib/constants.js";

const TEXT_EXT = /\.(json|[cm]?[jt]sx?|css|scss|sass|less|mdx?|ya?ml|html|vue|svelte|txt|toml|svg)$/i;
const MAX_BYTES = 300_000;

/**
 * Petición que devuelve un archivo del repositorio en bruto. Con token se usa
 * la API de GitHub (repositorios privados); sin token, raw.githubusercontent.com,
 * que no gasta el límite de peticiones anónimas de la API.
 */
export function githubFileRequest(repoUrl, path, token) {
  const gh = parseGithubRepo(repoUrl || "");
  if (!gh || !path) return null;
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  if (!token) return { url: `https://raw.githubusercontent.com/${gh.owner}/${gh.repo}/HEAD/${encoded}`, init: {} };
  return {
    url: `https://api.github.com/repos/${gh.owner}/${gh.repo}/contents/${encoded}`,
    init: { headers: { Accept: "application/vnd.github.raw", Authorization: `Bearer ${token}` } },
  };
}

/**
 * Texto de un archivo del repositorio. Usa el contenido que trajo el análisis
 * y, si no lo trajo (repositorios grandes), lo pide a GitHub desde el
 * navegador al seleccionarlo. Nada se guarda fuera de esta pestaña (ADR-0002).
 */
export function useRepoFile({ path, fileContents, repoUrl, token, enabled = true }) {
  const known = path ? fileContents?.[path] : undefined;
  const [fetched, setFetched] = useState({ path: null, text: null });

  useEffect(() => {
    if (!enabled || !path || typeof known === "string" || !TEXT_EXT.test(path)) return undefined;
    const request = githubFileRequest(repoUrl, path, token);
    if (!request) return undefined;
    const controller = new AbortController();
    fetch(request.url, { ...request.init, signal: controller.signal })
      .then((response) => (response.ok ? response.text() : null))
      .then((text) => {
        if (typeof text === "string" && text.length <= MAX_BYTES && !text.includes("\0")) setFetched({ path, text });
      })
      .catch(() => {});
    return () => controller.abort();
  }, [enabled, path, known, repoUrl, token]);

  if (typeof known === "string") return known;
  return fetched.path === path ? fetched.text : null;
}
