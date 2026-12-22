import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
export type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
const Context = createContext<{ prompt: InstallPromptEvent | null; installed: boolean; clear: () => void }>({ prompt: null, installed: false, clear: () => {} });
export function InstallPromptProvider({ children }: { children: ReactNode }) {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true);
    const onPrompt = (e: Event) => { e.preventDefault(); setPrompt(e as InstallPromptEvent); };
    const onInstalled = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);
  return <Context.Provider value={{ prompt, installed, clear: () => setPrompt(null) }}>{children}</Context.Provider>;
}
export const useInstallPrompt = () => useContext(Context);
