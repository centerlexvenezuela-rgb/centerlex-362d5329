import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { installStore } from "@/lib/pwa-install";
export type { InstallPromptEvent } from "@/lib/pwa-install";
const Context = createContext({ ...installStore.getSnapshot(), request: installStore.request });
export function InstallPromptProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(installStore.subscribe, installStore.getSnapshot);
  return <Context.Provider value={{ ...state, request: installStore.request }}>{children}</Context.Provider>;
}
export const useInstallPrompt = () => useContext(Context);
