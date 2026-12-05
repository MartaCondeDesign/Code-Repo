import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n.jsx";

function Link({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-2 hover:underline">
      {children}
    </a>
  );
}

export function AppFooter({ onStartTour }) {
  const { t, tr } = useI18n();
  return (
    <footer className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t bg-card px-5 py-1.5 text-caption text-muted-foreground">
      <div className="flex flex-wrap items-center gap-2">
        <span>{t.tagline}</span>
        <Button variant="link" size="xs" className="h-auto px-0 text-caption" onClick={onStartTour}>
          {tr("Cómo empezar", "Getting started")}
        </Button>
      </div>
      <span>
        {tr("Hecho por", "Made by")}: <Link href="https://www.martaconde.com">Marta Conde</Link> · <Link href="https://www.linkedin.com/in/martacondedesign">LinkedIn</Link> ·{" "}
        <Link href="https://www.youtube.com/@martacondedesign">YouTube</Link> | {tr("Remix del proyecto de:", "Remix of a project by:")}{" "}
        <Link href="https://agentic-design-system-visualization.vercel.app/">Cristian Morales</Link>
      </span>
    </footer>
  );
}
