import { createContext, useContext, useMemo } from "react";

/**
 * Textos de interfaz. La app es estrictamente bilingüe (es / en):
 * cualquier cadena visible nueva se registra aquí en ambos idiomas,
 * o se escribe con `tr("es", "en")` cuando es de un solo uso.
 */
export const STRINGS = {
  es: {
    title: "Code Repo",
    tagline: "Tu repositorio de código explicado en lenguaje de diseño",
    repoPlaceholder: "https://github.com/usuario/repo",
    repoButton: "Mapear repositorio",
    repoAnalyzing: "Leyendo la estructura y creando el mapa,",
    repoAnalyzingSub: "dame unos segundos…",
    map: "Mapa visual",
    repository: "Repositorio",
    information: "Información",
    what: "Qué es",
    does: "Para qué sirve",
    relatedTo: "Relacionado con",
    guide: "Guía",
    projectGuide: "Project guide",
    noResults: "Sin resultados",
    close: "Cerrar",
    authError: "El repositorio requiere autenticación.",
    rateLimited: "GitHub ha limitado las peticiones anónimas. Añade un token para continuar.",
  },
  en: {
    title: "Code Repo",
    tagline: "Your code repo explained in design language",
    repoPlaceholder: "https://github.com/user/repo",
    repoButton: "Map repository",
    repoAnalyzing: "Reading the structure and building the map,",
    repoAnalyzingSub: "give me a few seconds…",
    map: "Visual map",
    repository: "Repository",
    information: "Information",
    what: "What it is",
    does: "What it does",
    relatedTo: "Related to",
    guide: "Guide",
    projectGuide: "Project guide",
    noResults: "No results",
    close: "Close",
    authError: "Repository requires authentication.",
    rateLimited: "GitHub rate-limited anonymous requests. Add a token to continue.",
  },
};

export const LANGUAGES = [
  { code: "es", label: "Español" },
  { code: "en", label: "English" },
];

export function normalizeLang(value) {
  return value === "en" ? "en" : "es";
}

const I18nContext = createContext(null);

export function I18nProvider({ lang, setLang, children }) {
  const value = useMemo(() => {
    const safe = normalizeLang(lang);
    return {
      lang: safe,
      setLang,
      t: STRINGS[safe],
      tr: (es, en) => (safe === "es" ? es : en),
    };
  }, [lang, setLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
