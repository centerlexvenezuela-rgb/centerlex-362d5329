import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { InstallPromptProvider } from "@/components/InstallPromptProvider";
import { InstallAppButton } from "@/components/InstallAppButton";
import { detectInstallPlatform, installStore, type InstallPromptEvent } from "@/lib/pwa-install";

installStore.initialize();
function offer(outcome: "accepted" | "dismissed" = "dismissed") {
  const event = new Event("beforeinstallprompt", { cancelable: true }) as InstallPromptEvent;
  event.prompt = vi.fn().mockResolvedValue(undefined);
  event.userChoice = Promise.resolve({ outcome });
  act(() => { window.dispatchEvent(event); });
  return event;
}
afterEach(cleanup);
test("captures early event, prevents default, consumes once, and accepts a new event after dismissal", async () => {
  const event = offer();
  expect(event.defaultPrevented).toBe(true);
  expect(installStore.getSnapshot().prompt).toBe(event);
  const result = installStore.request();
  expect(event.prompt).toHaveBeenCalledTimes(1); // synchronous invocation
  expect(installStore.request()).toBeNull();
  expect(await result).toBe("dismissed");
  const retry = offer("accepted");
  expect(await installStore.request()).toBe("accepted");
  expect(retry.prompt).toHaveBeenCalledTimes(1);
  expect(installStore.getSnapshot().outcome).toBe("accepted");
  expect(installStore.getSnapshot().installed).toBe(false); // acceptance is not appinstalled
});
test("button opens native prompt immediately and does not show manual instructions after cancel", async () => {
  const event = offer();
  render(<InstallPromptProvider><InstallAppButton label="Instalar en tu teléfono móvil" /></InstallPromptProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Instalar en tu teléfono móvil" }));
  expect(event.prompt).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Instalación cancelada"));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
test("identifies iPhone Chrome, iPad desktop mode, Android Edge and Samsung separately", () => {
  expect(detectInstallPlatform("iPhone CriOS/120 Safari", "iPhone", 1)).toMatchObject({ ios: true, browser: "Google Chrome", nativeCandidate: false });
  expect(detectInstallPlatform("Macintosh Safari", "MacIntel", 5).ios).toBe(true);
  expect(detectInstallPlatform("Android Chrome/120 EdgA/120", "Linux", 1)).toMatchObject({ android: true, browser: "Microsoft Edge", nativeCandidate: true });
  expect(detectInstallPlatform("Android SamsungBrowser/22 Chrome/110", "Linux", 1).browser).toBe("Samsung Internet");
});
test("failed native prompt is consumed and can be replaced by a fresh event", async () => {
  const event = offer();
  event.prompt = vi.fn(() => { throw new Error("browser refused"); });
  await expect(installStore.request()).rejects.toThrow("browser refused");
  expect(installStore.getSnapshot().prompt).toBeNull();
  offer();
  expect(await installStore.request()).toBe("dismissed");
});
test("confirmed installation clears prompt and prevents another install", () => {
  offer();
  act(() => { window.dispatchEvent(new Event("appinstalled")); });
  expect(installStore.getSnapshot().installed).toBe(true);
  expect(installStore.getSnapshot().prompt).toBeNull();
  expect(installStore.request()).toBeNull();
  render(<InstallPromptProvider><InstallAppButton /></InstallPromptProvider>);
  fireEvent.click(screen.getByRole("button", { name: "Aplicación instalada" }));
  expect(screen.getByRole("link", { name: "Abrir CenterLex" })).toHaveAttribute("href", "/auth");
});

test.each(["standalone", "safari"])("detects previously installed application via %s", async mode => {
  vi.resetModules();
  const oldMedia = window.matchMedia;
  const oldStandalone = Object.getOwnPropertyDescriptor(navigator, "standalone");
  window.matchMedia = vi.fn(query => ({ ...oldMedia(query), matches: mode === "standalone" }));
  Object.defineProperty(navigator, "standalone", { configurable: true, value: mode === "safari" });
  try {
    const { installStore: fresh } = await import("@/lib/pwa-install");
    fresh.initialize();
    expect(fresh.getSnapshot().installed).toBe(true);
    expect(fresh.request()).toBeNull();
  } finally {
    window.matchMedia = oldMedia;
    if (oldStandalone) Object.defineProperty(navigator, "standalone", oldStandalone);
    else delete (navigator as Navigator & { standalone?: boolean }).standalone;
  }
});
