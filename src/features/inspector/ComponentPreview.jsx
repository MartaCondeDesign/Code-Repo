import { useMemo } from "react";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { findStoryFile, parseComponentAnatomy, storybookEmbedUrl, storybookStoryId, storybookStoryUrl } from "@/lib/component-anatomy.js";
import { useI18n } from "@/lib/i18n.jsx";
import { useRepoFile } from "@/hooks/use-repo-file.js";

/** Story publicada en Storybook, incrustada tal cual la ve el equipo. */
function StoryEmbed({ embedUrl, storyUrl, title }) {
  const { tr } = useI18n();
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="meta-label">{tr("Vista en Storybook", "Storybook view")}</span>
        {storyUrl && (
          <Button asChild variant="ghost" size="xs">
            <a href={storyUrl} target="_blank" rel="noreferrer">
              <ExternalLink />
              {tr("Abrir en Storybook", "Open in Storybook")}
            </a>
          </Button>
        )}
      </div>
      <iframe
        title={title}
        src={embedUrl}
        loading="lazy"
        sandbox="allow-scripts allow-same-origin"
        className="h-72 w-full rounded-lg border bg-background"
      />
    </div>
  );
}

/** Variantes y props leídas del código: la "ficha" del componente en lenguaje de diseño. */
function Anatomy({ anatomy }) {
  const { tr } = useI18n();
  return (
    <div className="grid gap-block" data-readable>
      <span className="meta-label">{tr("Anatomía del componente", "Component anatomy")}</span>
      {anatomy.variants.length > 0 && (
        <div className="grid gap-block rounded-lg border bg-background p-3">
          <span className="text-caption font-semibold text-muted-foreground">{tr("Variantes", "Variants")}</span>
          {anatomy.variants.map((variant) => (
            <div key={variant.name} className="grid gap-1">
              <span className="font-mono text-caption">{variant.name}</span>
              <div className="flex flex-wrap gap-1">
                {variant.options.map((option) => (
                  <Badge
                    key={option}
                    variant={option === variant.defaultValue ? "default" : "outline"}
                    title={option === variant.defaultValue ? tr("Valor por defecto", "Default value") : undefined}
                  >
                    {option}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {anatomy.props.length > 0 && (
        <div className="grid gap-1 rounded-lg border bg-background p-3">
          <span className="text-caption font-semibold text-muted-foreground">{tr("Propiedades", "Properties")}</span>
          <dl className="grid gap-1">
            {anatomy.props.slice(0, 24).map((prop) => (
              <div key={prop.name} className="flex flex-wrap items-baseline gap-x-2 font-mono text-caption">
                <dt className="font-semibold">
                  {prop.name}
                  {prop.optional ? "?" : ""}
                </dt>
                <dd className="min-w-0 break-words text-muted-foreground">
                  {prop.type || (prop.defaultValue === undefined ? "—" : "")}
                  {prop.defaultValue !== undefined && `${prop.type ? " " : ""}= ${prop.defaultValue}`}
                </dd>
              </div>
            ))}
            {anatomy.props.length > 24 && <span className="text-caption text-muted-foreground">+{anatomy.props.length - 24}</span>}
          </dl>
        </div>
      )}
    </div>
  );
}

/**
 * Vista previa de un componente sin ejecutar su código: la story publicada en
 * Storybook, si existe, y su anatomía (variantes y props) leída del código.
 */
export function ComponentPreview({ path, content, files, fileContents, repoUrl, token, storybookUrl }) {
  const anatomy = useMemo(() => parseComponentAnatomy(content, path), [content, path]);
  const storyFile = useMemo(() => (storybookUrl ? findStoryFile(path, files) : null), [path, files, storybookUrl]);
  const storySource = useRepoFile({ path: storyFile, fileContents, repoUrl, token, enabled: Boolean(storyFile) });
  const story = useMemo(() => {
    const id = storybookStoryId(storySource);
    if (!storybookUrl || !id) return null;
    return { embedUrl: storybookEmbedUrl(storybookUrl, id), storyUrl: storybookStoryUrl(storybookUrl, id) };
  }, [storySource, storybookUrl]);

  if (!anatomy && !story?.embedUrl) return null;
  return (
    <div className="grid gap-section">
      {story?.embedUrl && <StoryEmbed embedUrl={story.embedUrl} storyUrl={story.storyUrl} title={anatomy?.name || path} />}
      {anatomy && <Anatomy anatomy={anatomy} />}
    </div>
  );
}
