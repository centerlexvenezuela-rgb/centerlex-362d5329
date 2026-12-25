export type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
type Snapshot = { prompt: InstallPromptEvent | null; installed: boolean; outcome: "accepted" | "dismissed" | null };
let snapshot: Snapshot = { prompt: null, installed: false, outcome: null };
const listeners = new Set<() => void>();
let initialized = false;
const update = (patch: Partial<Snapshot>) => {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach(listener => listener());
};
export const installStore = {
  subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  getSnapshot: () => snapshot,
  // Called before React renders, not in an effect: retain even early browser events.
  initialize() {
    if (initialized) return;
    initialized = true;
    const media = window.matchMedia("(display-mode: standalone)");
    update({ installed: media.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true });
    media.addEventListener("change", () => {
      if (media.matches) update({ installed: true, prompt: null });
    });
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      if (!snapshot.installed) update({ prompt: event as InstallPromptEvent, outcome: null });
    });
    window.addEventListener("appinstalled", () => update({ installed: true, prompt: null, outcome: "accepted" }));
  },
  request(): Promise<"accepted" | "dismissed"> | null {
    const event = snapshot.prompt;
    if (!event || snapshot.installed) return null;
    // Consume before prompting, preventing double clicks. No await before prompt().
    update({ prompt: null });
    try {
      const prompting = event.prompt();
      return Promise.resolve(prompting).then(() => event.userChoice).then(choice => {
        update({ outcome: choice.outcome });
        return choice.outcome;
      });
    } catch (error) { return Promise.reject(error); }
  },
};

export function detectInstallPlatform(ua: string, platform: string, touchPoints: number) {
  const ios = /iPad|iPhone|iPod/i.test(ua) || (platform === "MacIntel" && touchPoints > 1);
  const browser = /SamsungBrowser/i.test(ua) ? "Samsung Internet" : /EdgA|Edg\//i.test(ua) ? "Microsoft Edge" : /CriOS|Chrome/i.test(ua) ? "Google Chrome" : /FxiOS|Firefox/i.test(ua) ? "Firefox" : /Safari/i.test(ua) ? "Safari" : "este navegador";
  return { ios, android: /Android/i.test(ua), browser, nativeCandidate: !ios && /Chrome|Chromium|Edg|SamsungBrowser/i.test(ua) };
}

// Missing event alone is not evidence of a broken PWA or an unsupported browser.
export async function checkInstallRequirements(): Promise<string[]> {
  const problems: string[] = [];
  if (!window.isSecureContext) problems.push("La instalación requiere una conexión segura HTTPS.");
  if (window.self !== window.top) problems.push("Abra el sitio publicado fuera de la vista previa o de un navegador integrado.");
  const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  if (!link) return [...problems, "No se encontró el vínculo al manifest de la aplicación."];
  try {
    const response = await fetch(link.href);
    if (!response.ok) throw new Error("manifest");
    const manifest = await response.json();
    if (!manifest.name || !manifest.short_name) problems.push("El manifest no incluye los nombres de la aplicación.");
    if (manifest.display !== "standalone") problems.push("El manifest no configura la apertura como aplicación independiente.");
    const start = new URL(manifest.start_url || "", link.href);
    const scope = new URL(manifest.scope || ".", start);
    if (start.origin !== location.origin || !start.href.startsWith(scope.href)) problems.push("La dirección de inicio no está dentro del ámbito de la aplicación.");
    if (!(await fetch(start.href)).ok) problems.push("La página de inicio de la aplicación no está disponible.");
    for (const size of [192, 512]) {
      const icon = manifest.icons?.find((item: { sizes?: string }) => item.sizes?.split(" ").includes(`${size}x${size}`));
      if (!icon) { problems.push(`Falta el icono de ${size} × ${size}.`); continue; }
      const image = new Image();
      image.src = new URL(icon.src, link.href).href;
      try {
        await image.decode();
        if (image.naturalWidth !== size || image.naturalHeight !== size) problems.push(`El icono de ${size} × ${size} tiene dimensiones incorrectas.`);
      } catch { problems.push(`No se pudo cargar el icono de ${size} × ${size}.`); }
    }
  } catch { problems.push("No se pudo verificar el manifest. Compruebe su conexión y vuelva a intentarlo."); }
  return problems;
}
