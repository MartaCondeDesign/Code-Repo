import { useEffect, useState } from "react";
import { Eye, EyeOff, Info, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n.jsx";

/**
 * Pide un Personal Access Token cuando GitHub exige autenticación o limita
 * las peticiones anónimas. El token nunca sale del navegador salvo para
 * autenticar la llamada de análisis (regla 29).
 */
export function TokenDialog({ request, initialToken, persisted, onClose, onSubmit, onDelete }) {
  const { tr } = useI18n();
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const [persist, setPersist] = useState(true);

  useEffect(() => {
    if (!request) return;
    setValue(initialToken || "");
    setPersist(persisted || !initialToken);
    setShow(false);
  }, [request, initialToken, persisted]);

  const rate = request?.reason === "rate";

  return (
    <Dialog open={Boolean(request)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mb-1 grid size-10 place-items-center rounded-full bg-accent text-primary">
            <Lock className="size-5" aria-hidden="true" />
          </div>
          <DialogTitle>{tr("Introduce tu token de acceso", "Enter your access token")}</DialogTitle>
          <DialogDescription>
            {rate
              ? tr("GitHub ha limitado las peticiones anónimas desde esta red. Con un token personal el análisis puede continuar.", "GitHub has rate-limited anonymous requests from this network. With a personal token the analysis can continue.")
              : tr("Este repositorio es privado o requiere autenticación. Introduce tu token de acceso personal para que GitHub permita analizarlo.", "This repository is private or requires authentication. Enter your personal access token so GitHub allows it to be analyzed.")}
          </DialogDescription>
        </DialogHeader>

        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (value.trim()) onSubmit(value.trim(), persist);
          }}
        >
          <div className="relative">
            <Input
              type={show ? "text" : "password"}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="ghp_..."
              spellCheck={false}
              autoComplete="off"
              aria-label={tr("Token de acceso personal", "Personal access token")}
              className="pr-10 font-mono"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground"
              aria-label={show ? tr("Ocultar token", "Hide token") : tr("Mostrar token", "Show token")}
              onClick={() => setShow((v) => !v)}
            >
              {show ? <EyeOff /> : <Eye />}
            </Button>
          </div>
          <a
            href="https://github.com/settings/tokens/new?scopes=repo&description=code-repo-analyzer"
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-fit items-center gap-1.5 text-xs text-primary underline underline-offset-2"
          >
            <Info className="size-3.5" aria-hidden="true" />
            {tr("¿Cómo obtener este token?", "How to get this token?")}
          </a>
          <Label className="flex cursor-pointer items-center gap-2 text-xs font-normal text-muted-foreground">
            <Checkbox checked={persist} onCheckedChange={(v) => setPersist(v === true)} />
            {tr("Guardar token en este navegador para futuras búsquedas", "Save token in this browser for future searches")}
          </Label>
          <div className="grid gap-1 rounded-md border border-secondary-border bg-accent/60 p-3">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-accent-foreground">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {tr("Privacidad y seguridad", "Privacy & security")}
            </span>
            <p className="text-caption leading-relaxed text-accent-foreground/90">
              {tr(
                "Code Repo no guarda código, datos del repositorio ni tokens en servidores o bases de datos. El análisis se hace en memoria durante una única sesión y el token solo se usa para autenticar la petición a GitHub.",
                "Code Repo does not store code, repository data or tokens on servers or databases. Analysis runs in memory for a single session and the token is only used to authenticate the request to GitHub."
              )}
            </p>
          </div>
          <DialogFooter className="mt-2 gap-2 sm:justify-between">
            <Button type="button" variant="destructive-outline" onClick={onDelete} disabled={!initialToken && !value}>
              {tr("Eliminar token", "Delete token")}
            </Button>
            <Button type="submit" disabled={!value.trim()}>
              {tr("Analizar repo", "Analyze repo")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
