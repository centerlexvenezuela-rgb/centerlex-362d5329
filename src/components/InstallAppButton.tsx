import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useInstallPrompt } from "@/components/InstallPromptProvider";
import { checkInstallRequirements, detectInstallPlatform } from "@/lib/pwa-install";

export const InstallAppButton = ({ label = "Descargar App", url = "" }: { label?: string; url?: string }) => {
  const { prompt, installed, outcome, request } = useInstallPrompt();
  const [helpOpen, setHelpOpen] = useState(false);
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const device = detectInstallPlatform(navigator.userAgent, navigator.platform, navigator.maxTouchPoints);
  const text = label?.trim() || "Descargar App";
  const href = url?.trim() ? (/^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`) : "";

  const handleClick = () => {
    if (installed) { setHelpOpen(true); return; }
    if (!device.ios && prompt) {
      // Native prompt invoked synchronously in this user click, before any await.
      const result = request();
      if (!result) return;
      setBusy(true);
      setHelpOpen(false);
      result.then(choice => setStatus(choice === "accepted"
        ? "Solicitud aceptada. Espere a que el navegador complete la instalación."
        : "Instalación cancelada. Podrá intentarlo de nuevo cuando el navegador vuelva a ofrecerla."))
        .catch(() => setStatus("El navegador no pudo abrir el aviso. Vuelva a intentarlo cuando ofrezca nuevamente la instalación."))
        .finally(() => setBusy(false));
      return;
    }
    setHelpOpen(true);
    setChecking(true);
    setProblems([]);
    checkInstallRequirements().then(setProblems).finally(() => setChecking(false));
  };

  if (href) return <Button asChild variant="outline" size="sm"><a href={href} target="_blank" rel="noopener noreferrer"><Download className="h-4 w-4 mr-1.5" /> {text}</a></Button>;

  return <>
    <Button onClick={handleClick} disabled={busy} variant="outline" size="sm"><Download className="h-4 w-4 mr-1.5" />{installed ? "Aplicación instalada" : text}</Button>
    {(status || outcome === "dismissed") && !installed && <p role="status" className="text-xs text-muted-foreground mt-2">{status || "Instalación cancelada. Espere a que el navegador vuelva a ofrecerla."}</p>}
    <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{installed ? "CenterLex ya está instalada" : "Instalar CenterLex en su dispositivo"}</DialogTitle>
          <DialogDescription>{installed ? "Puede continuar aquí o abrir CenterLex desde su icono en la pantalla de inicio." : `Opciones de instalación para ${device.browser}${device.ios ? " en iPhone / iPad" : device.android ? " en Android" : ""}.`}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm text-muted-foreground">
          {installed ? <Button asChild><a href="/auth">Abrir CenterLex</a></Button> : checking ? <p role="status">Comprobando los requisitos de instalación…</p> : problems.length ? <div role="alert"><p className="font-medium text-foreground">Hay requisitos que no pudieron verificarse:</p><ul className="list-disc pl-5">{problems.map(problem => <li key={problem}>{problem}</li>)}</ul></div> : device.ios ? <>
            <p>En {device.browser}, abra el menú Compartir y seleccione «Añadir a pantalla de inicio»; confirme con «Añadir».</p>
            {device.browser !== "Safari" && <p>En versiones compatibles de iOS 16.4 o posteriores puede aparecer esta opción en Compartir. Si no aparece, abra esta página en Safari y utilice su botón Compartir.</p>}
            <p>iPhone y iPad no ofrecen el aviso programático beforeinstallprompt.</p>
          </> : device.nativeCandidate ? <>
            <p role="status">El navegador todavía no ha ofrecido el aviso nativo. La ausencia del aviso no significa que la aplicación no sea instalable.</p>
            <p>Los archivos básicos se verificaron. La disponibilidad final depende del navegador: puede retrasar el aviso, estar en modo privado, haber rechazado una instalación anterior o tener la aplicación ya instalada.</p>
            <Button onClick={handleClick} disabled={!prompt || busy}>Instalar ahora</Button>
            <details><summary className="cursor-pointer text-foreground">Ver alternativa del menú del navegador</summary><p className="mt-2">{device.browser === "Samsung Internet" ? "Abra el menú ☰ y busque «Añadir página a» → «Pantalla de inicio» o el icono de instalación disponible." : device.android ? "Abra el menú ⋮ y busque «Instalar aplicación» o «Añadir a pantalla de inicio»." : "Busque el icono de instalación en la barra de direcciones o la opción de instalar esta página en el menú del navegador."} Si no aparece, no se puede forzar la instalación desde esta página.</p></details>
          </> : <p>{device.android ? `En ${device.browser}, abra el menú y busque «Añadir a pantalla de inicio» o «Instalar», si están disponibles. Para utilizar el aviso nativo del botón, pruebe Chrome en modo normal.` : "Este navegador no ofrece un aviso programático compatible. Utilice su opción de añadir o instalar la página, si existe, o abra CenterLex en Chrome o Microsoft Edge."}</p>}
          {!installed && <p className="text-xs">Use el sitio publicado https://centerlex.lovable.app fuera del editor y de navegadores integrados en otras aplicaciones.</p>}
        </div>
      </DialogContent>
    </Dialog>
  </>;
};
