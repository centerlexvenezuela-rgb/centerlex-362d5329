import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { defaultLandingContent } from "@/hooks/useBranding";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import { LandingContentSection } from "@/components/LandingContentSection";

const state = vi.hoisted(() => ({ content: {} as any, refresh: vi.fn(), update: vi.fn() }));
vi.mock("@/hooks/useBranding", async (original) => ({
  ...await original<any>(),
  useBranding: () => ({ branding: { app_title: "CenterLex", landing_content: state.content }, refresh: state.refresh }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({
  select: () => ({ limit: () => ({ maybeSingle: async () => ({ data: { id: "settings-test" } }) }) }),
  update: (payload: any) => { state.update(payload); return { eq: async () => ({ error: null }) }; },
}) } }));
vi.mock("@/components/RichTextEditor", () => ({ RichTextEditor: ({ value, onChange, ariaLabel }: any) =>
  <textarea aria-label={ariaLabel} value={value} onChange={e => onChange(e.target.value)} /> }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("Contenido público administrable", () => {
  it("guarda los dos documentos junto con los textos de inicio sin perder otros campos", async () => {
    state.content = { ...defaultLandingContent, android_url: "https://example.org/app.apk" };
    render(<LandingContentSection />);
    fireEvent.change(screen.getByRole("textbox", { name: "Contenido de la política de privacidad" }), { target: { value: "<p>Privacidad revisada</p>" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Contenido de los términos y condiciones" }), { target: { value: "<p>Términos revisados</p>" } });
    fireEvent.change(screen.getByLabelText("Botón de registro"), { target: { value: "Crear mi cuenta" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    await waitFor(() => expect(state.refresh).toHaveBeenCalled());
    expect(state.update.mock.calls[0][0].landing_content).toMatchObject({ privacy_content: "<p>Privacidad revisada</p>", terms_content: "<p>Términos revisados</p>", hero_register_label: "Crear mi cuenta", android_url: "https://example.org/app.apk" });
  });
  it.each([[Privacy, "privacy"], [Terms, "terms"]] as const)("muestra el documento guardado y elimina contenido ejecutable: %s", (Page, key) => {
    state.content = { ...defaultLandingContent, [`${key}_title`]: "Documento actualizado", [`${key}_date`]: "Fecha revisada", [`${key}_content`]: '<h2>Cláusula nueva</h2><p>Texto publicado</p><script>alert(1)</script><img src=x onerror="alert(1)">' };
    const { container } = render(<MemoryRouter><Page /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: "Documento actualizado" })).toBeInTheDocument();
    expect(screen.getByText("Texto publicado")).toBeInTheDocument();
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("[onerror]")).toBeNull();
  });
});
