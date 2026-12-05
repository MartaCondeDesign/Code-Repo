import { Network } from "lucide-react";
import { LANGUAGES, useI18n } from "@/lib/i18n.jsx";
import { cn } from "@/lib/utils";
import { ReadingOptions } from "./ReadingOptions.jsx";
import { RepoSearch } from "./RepoSearch.jsx";

function LanguageToggle() {
  const { lang, setLang, tr } = useI18n();
  return (
    <div role="radiogroup" aria-label={tr("Idioma", "Language")} className="flex h-8 items-center rounded-md border bg-card p-0.5">
      {LANGUAGES.map((l) => (
        <button
          key={l.code}
          type="button"
          role="radio"
          aria-checked={lang === l.code}
          aria-label={l.label}
          onClick={() => setLang(l.code)}
          className={cn(
            "h-full rounded-sm px-2 text-xs font-semibold text-muted-foreground transition-colors",
            lang === l.code && "bg-primary text-primary-foreground"
          )}
        >
          {l.code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function AppHeader({ repoUrl, onRepoUrlChange, onSubmit, analysis, readingOptions, onReadingOptionsChange, onRequestToken }) {
  const { t } = useI18n();
  return (
    <header className="z-20 flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 border-b bg-card/95 px-5 py-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground" aria-hidden="true">
          <Network className="size-4" />
        </span>
        <h1 className="text-base font-bold tracking-tight">{t.title}</h1>
      </div>

      <div className="order-3 flex w-full min-w-0 flex-col gap-1 md:order-none md:mx-auto md:w-auto md:max-w-[680px] md:flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <RepoSearch
            value={repoUrl}
            onChange={onRepoUrlChange}
            onSubmit={onSubmit}
            recent={analysis.recent}
            busy={analysis.busy}
            onRequestToken={onRequestToken}
          />
        </div>
        {analysis.error && (
          <p role="alert" className="text-xs text-destructive">
            {analysis.error}
          </p>
        )}
      </div>

      <div className="ml-auto flex items-center gap-2">
        <ReadingOptions options={readingOptions} onChange={onReadingOptionsChange} />
        <LanguageToggle />
      </div>
    </header>
  );
}
