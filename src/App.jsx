import { useCallback, useState } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { TooltipProvider } from "@/components/ui/tooltip";
import { STORAGE_KEYS } from "@/lib/constants.js";
import { I18nProvider, normalizeLang, useI18n } from "@/lib/i18n.jsx";
import { cn } from "@/lib/utils";
import { useLocalStorage } from "@/hooks/use-local-storage.js";
import { useRepoAnalysis } from "@/hooks/use-repo-analysis.js";
import { MapProvider, useMap } from "@/state/map-store.jsx";
import { AppHeader } from "@/features/header/AppHeader.jsx";
import { readingClassNames, sanitizeReadingOptions } from "@/features/header/ReadingOptions.jsx";
import { RepoTree } from "@/features/tree/RepoTree.jsx";
import { MapCanvas } from "@/features/canvas/MapCanvas.jsx";
import { Inspector } from "@/features/inspector/Inspector.jsx";
import { ProjectGuide } from "@/features/guide/ProjectGuide.jsx";
import { OnboardingTour } from "@/features/onboarding/OnboardingTour.jsx";
import { TokenDialog } from "@/features/token/TokenDialog.jsx";
import { AppFooter } from "@/features/footer/AppFooter.jsx";

// Los divisores cambian el cursor pero no muestran líneas en reposo.
const quietHandle = "w-1.5 bg-transparent after:w-1.5 hover:bg-accent focus-visible:bg-accent";

function Workspace({ busy, progress }) {
  const { selection, selectedNode } = useMap();
  const { tr } = useI18n();
  const inspectorOpen = Boolean(selection.path || selectedNode);
  return (
    <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1">
      <ResizablePanel id="tree" defaultSize={340} minSize={240} maxSize={680} className="border-r">
        <RepoTree />
      </ResizablePanel>
      <ResizableHandle aria-label={tr("Redimensionar árbol del repositorio", "Resize repository tree")} className={quietHandle} />
      <ResizablePanel id="canvas" minSize={320}>
        <MapCanvas busy={busy} progress={progress} />
      </ResizablePanel>
      {inspectorOpen && (
        <>
          <ResizableHandle aria-label={tr("Redimensionar panel derecho", "Resize right panel")} className={quietHandle} />
          <ResizablePanel id="inspector" defaultSize={360} minSize={280} maxSize={680} className="border-l">
            <Inspector />
          </ResizablePanel>
        </>
      )}
    </ResizablePanelGroup>
  );
}

function Shell() {
  const { loadMap, data } = useMap();
  const [repoUrl, setRepoUrl] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [readingOptions, setReadingOptions] = useLocalStorage(STORAGE_KEYS.reading, {}, sanitizeReadingOptions);

  const onLoaded = useCallback(
    (result) => {
      loadMap(result);
      setGuideOpen(true);
    },
    [loadMap]
  );
  const analysis = useRepoAnalysis({ onLoaded });

  const readingSize = readingOptions.fontSize || 12;

  return (
    <div
      className={cn("flex h-dvh flex-col bg-background text-foreground", readingClassNames(readingOptions))}
      style={{ "--reading-size": `${readingSize}px` }}
    >
      <AppHeader
        repoUrl={repoUrl}
        onRepoUrlChange={(v) => {
          setRepoUrl(v);
          analysis.clearError();
        }}
        onSubmit={(url) => analysis.analyze(url)}
        analysis={analysis}
        readingOptions={readingOptions}
        onReadingOptionsChange={setReadingOptions}
        onRequestToken={analysis.requestToken}
      />

      <Workspace busy={analysis.busy} progress={analysis.progress} />

      <ProjectGuide open={guideOpen} onOpenChange={setGuideOpen} repoUrl={data.repoUrl || null} />

      <OnboardingTour open={tourOpen} onClose={() => setTourOpen(false)} guideOpen={guideOpen} setGuideOpen={setGuideOpen} />

      <TokenDialog
        request={analysis.tokenRequest}
        initialToken={analysis.token}
        persisted={analysis.hasStoredToken}
        onClose={analysis.closeTokenRequest}
        onDelete={() => {
          analysis.deleteToken();
          analysis.closeTokenRequest();
        }}
        onSubmit={(token, persist) => {
          const url = analysis.tokenRequest?.url || repoUrl;
          analysis.saveToken(token, persist);
          analysis.closeTokenRequest();
          analysis.analyze(url, token);
        }}
      />

      <AppFooter onStartTour={() => setTourOpen(true)} />
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useLocalStorage(STORAGE_KEYS.lang, "es", normalizeLang);
  return (
    <I18nProvider lang={lang} setLang={setLang}>
      <TooltipProvider delayDuration={200}>
        <MapProvider>
          <Shell />
        </MapProvider>
      </TooltipProvider>
    </I18nProvider>
  );
}
