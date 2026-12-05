import { Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { codeLanguage } from "@/lib/explanations.js";
import { useI18n } from "@/lib/i18n.jsx";

export function downloadText(filename, content) {
  if (content == null) return;
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename || "file.txt";
  a.click();
  URL.revokeObjectURL(url);
}

export function FileViewerDialog({ open, onOpenChange, path, content }) {
  const { tr } = useI18n();
  const name = path.split("/").pop();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[90vh] max-w-[min(1100px,95vw)] flex-col gap-0 p-0 sm:max-w-[min(1100px,95vw)]">
        <DialogHeader className="flex-row items-center justify-between gap-3 border-b px-5 py-3 pr-12 text-left">
          <div className="grid min-w-0 gap-0.5">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="border-secondary-border">{codeLanguage(path)}</Badge>
              <DialogTitle className="truncate font-mono text-sm">{name}</DialogTitle>
            </div>
            <DialogDescription className="truncate font-mono text-caption">{path}</DialogDescription>
          </div>
          {content != null && (
            <Button size="sm" onClick={() => downloadText(name, content)}>
              <Download />
              {tr("Descargar", "Download")}
            </Button>
          )}
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-auto bg-background">
          {content != null ? (
            <pre className="p-5 text-xs leading-relaxed">
              <code>{content}</code>
            </pre>
          ) : (
            <p className="p-5 text-sm text-muted-foreground">
              {tr("La vista previa no está disponible para este archivo binario o de gran tamaño.", "Preview is unavailable for this binary or large file.")}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
