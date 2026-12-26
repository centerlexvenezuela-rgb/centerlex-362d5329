import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useBranding, LandingContent, defaultLandingContent } from "@/hooks/useBranding";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Home, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { RichTextEditor } from "@/components/RichTextEditor";

type FieldDef = {
  key: keyof LandingContent;
  label: string;
  multiline?: boolean;
  rows?: number;
  hint?: string;
  rich?: boolean;
};

type Group = { title: string; description?: string; fields: FieldDef[] };

const groups: Group[] = [
  {
    title: "Encabezado",
    fields: [
      { key: "header_login_button", label: "Botón de inicio de sesión" },
    ],
  },
  {
    title: "Sección principal (Hero)",
    description:
      "Puede personalizar el título, subtítulo, descripción y botones. Deje título o subtítulo vacíos para usar los de la aplicación.",
    fields: [
      { key: "hero_title", label: "Título principal" },
      { key: "hero_subtitle", label: "Subtítulo principal" },
      { key: "hero_description", label: "Descripción", multiline: true, rows: 5 },
      { key: "hero_cta_primary", label: "Botón principal (Ingresar)" },
      { key: "hero_cta_secondary", label: "Botón secundario (Solicitar)" },
      { key: "hero_register_label", label: "Botón de registro" },
      { key: "hero_payment_label", label: "Botón de reporte de pago" },
    ],
  },
  {
    title: "Sección de características",
    fields: [
      { key: "features_title", label: "Título de la sección" },
      { key: "feature_1_title", label: "Característica 1 — título" },
      { key: "feature_1_desc", label: "Característica 1 — descripción", multiline: true, rows: 2 },
      { key: "feature_2_title", label: "Característica 2 — título" },
      { key: "feature_2_desc", label: "Característica 2 — descripción", multiline: true, rows: 2 },
      { key: "feature_3_title", label: "Característica 3 — título" },
      { key: "feature_3_desc", label: "Característica 3 — descripción", multiline: true, rows: 2 },
      { key: "feature_4_title", label: "Característica 4 — título" },
      { key: "feature_4_desc", label: "Característica 4 — descripción", multiline: true, rows: 2 },
    ],
  },
  {
    title: 'Sección "Por qué elegirnos"',
    description:
      "Use {app_title} en el texto y se reemplazará automáticamente por el título de su aplicación.",
    fields: [
      { key: "why_title", label: "Título", hint: "Soporta {app_title}" },
      { key: "why_paragraph_1", label: "Párrafo 1", multiline: true, rows: 4 },
      { key: "why_paragraph_2", label: "Párrafo 2", multiline: true, rows: 4, hint: "Soporta {app_title}" },
    ],
  },
  {
    title: "Formulario de contacto",
    fields: [
      { key: "contact_title", label: "Título" },
      { key: "contact_subtitle", label: "Subtítulo", multiline: true, rows: 2 },
      { key: "contact_first_name_label", label: "Etiqueta — Nombre" },
      { key: "contact_last_name_label", label: "Etiqueta — Apellido" },
      { key: "contact_email_label", label: "Etiqueta — Email" },
      { key: "contact_message_label", label: "Etiqueta — Mensaje" },
      { key: "contact_message_placeholder", label: "Texto guía del mensaje", multiline: true, rows: 2 },
      { key: "contact_submit_label", label: "Botón de envío" },
      { key: "contact_success_message", label: "Mensaje al enviar con éxito" },
      { key: "contact_error_message", label: "Mensaje si falla el envío" },
      { key: "contact_notification_warning", label: "Aviso si falla la notificación" },
    ],
  },
  {
    title: "Invitación al directorio en la página de inicio",
    fields: [
      { key: "directory_cta_badge", label: "Texto destacado del directorio" },
      { key: "directory_cta_title", label: "Título de la invitación" },
      { key: "directory_cta_description", label: "Descripción de la invitación", multiline: true },
      { key: "directory_cta_label", label: "Botón para ver el directorio" },
    ],
  },
  {
    title: "Directorio de abogados",
    description:
      "Botón que aparece a la derecha del encabezado de la página del directorio. Se abre en una pestaña nueva. Déjelo vacío para ocultarlo.",
    fields: [
      { key: "directory_button_label", label: "Texto del botón" },
      { key: "directory_button_url", label: "Enlace (URL)", hint: "Ej.: https://ejemplo.com" },
    ],
  },
  {
    title: "Página de descargas — presentación",
    description: "El encabezado abre /descargas. El enlace existente se conserva para Windows. Las imágenes se configuran con su URL; si se deja vacía se usa el logo de la aplicación.",
    fields: [
      { key: "install_button_label", label: "Texto del botón del encabezado" },
      { key: "downloads_title", label: "Título de la página" },
      { key: "downloads_description", label: "Descripción de la página", multiline: true },
    ],
  },
  {
    title: "Descarga — Windows",
    fields: [
      { key: "windows_title", label: "Título" },
      { key: "windows_description", label: "Descripción", multiline: true },
      { key: "windows_systems", label: "Sistemas compatibles y formato" },
      { key: "windows_image", label: "URL de la imagen" },
      { key: "windows_button_label", label: "Texto del botón (puede incluir versión)" },
      { key: "install_button_url", label: "Enlace de descarga (HTTPS)" },
    ],
  },
  {
    title: "Descarga — Android APK",
    fields: [
      { key: "android_title", label: "Título" },
      { key: "android_description", label: "Descripción", multiline: true },
      { key: "android_systems", label: "Sistemas compatibles y formato" },
      { key: "android_image", label: "URL de la imagen" },
      { key: "android_button_label", label: "Texto del botón (puede incluir versión)" },
      { key: "android_url", label: "Enlace de descarga (HTTPS)" },
    ],
  },
  {
    title: "Descarga — PWA",
    fields: [
      { key: "pwa_title", label: "Título" },
      { key: "pwa_description", label: "Descripción", multiline: true },
      { key: "pwa_systems", label: "Sistemas compatibles y formato" },
      { key: "pwa_image", label: "URL de la imagen" },
      { key: "pwa_button_label", label: "Texto del botón (puede incluir versión)" },
    ],
  },

  {
    title: "Pie de página",
    description: "Soporta {year}, {app_title} y {app_subtitle}.",
    fields: [
      { key: "footer_text", label: "Texto del pie de página" },
      { key: "footer_support_label", label: "Texto del botón de soporte" },
      { key: "footer_privacy_label", label: "Texto del enlace de privacidad" },
      { key: "footer_terms_label", label: "Texto del enlace de términos" },
      { key: "legal_back_label", label: "Botón para volver desde las páginas legales" },
    ],
  },
  {
    title: "Política de privacidad",
    description: "Edite el documento completo con títulos, párrafos, listas y enlaces. Se conserva el texto existente hasta que guarde cambios.",
    fields: [
      { key: "privacy_title", label: "Título de la política de privacidad" },
      { key: "privacy_date", label: "Última actualización de privacidad" },
      { key: "privacy_content", label: "Contenido de la política de privacidad", rich: true },
    ],
  },
  {
    title: "Términos y condiciones",
    description: "Edite el documento completo. Guardar no cambia las reglas de funcionamiento de las cuentas.",
    fields: [
      { key: "terms_title", label: "Título de los términos y condiciones" },
      { key: "terms_date", label: "Última actualización de términos" },
      { key: "terms_content", label: "Contenido de los términos y condiciones", rich: true },
    ],
  },
];

export const LandingContentSection = () => {
  const { branding, refresh } = useBranding();
  const [form, setForm] = useState<LandingContent>(branding.landing_content);
  const [saving, setSaving] = useState(false);

  useEffect(() => { setForm(branding.landing_content); }, [branding.landing_content]);

  const update = (k: keyof LandingContent, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    const { data: existing } = await supabase
      .from("app_settings").select("id").limit(1).maybeSingle();
    const payload = { landing_content: form as any, updated_at: new Date().toISOString() };
    let error;
    if (existing) {
      ({ error } = await supabase.from("app_settings")
        .update(payload).eq("id", existing.id));
    } else {
      ({ error } = await supabase.from("app_settings").insert(payload as any));
    }
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Página de inicio actualizada");
    refresh();
  };

  const handleReset = () => {
    setForm(defaultLandingContent);
    toast.info("Valores predeterminados cargados. Recuerde guardar para aplicarlos.");
  };

  return (
    <Card className="p-6 shadow-elegant">
      <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Home className="h-5 w-5 text-accent" />
          <h2 className="font-serif text-xl">Página de inicio</h2>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleReset}>
          <RotateCcw className="h-4 w-4 mr-2" /> Restaurar predeterminados
        </Button>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Edite los textos de inicio, descargas, política de privacidad y términos y condiciones. Guarde al finalizar.
      </p>

      <div className="space-y-8">
        {groups.map((g, i) => (
          <div key={g.title}>
            {i > 0 && <Separator className="mb-6" />}
            <h3 className="font-serif text-lg mb-1">{g.title}</h3>
            {g.description && (
              <p className="text-xs text-muted-foreground mb-4">{g.description}</p>
            )}
            <div className="grid gap-4 md:grid-cols-2">
              {g.fields.map((f) => (
                <div
                  key={f.key}
                  className={`space-y-2 ${f.multiline || f.rich ? "md:col-span-2" : ""}`}
                >
                  <Label htmlFor={f.key}>{f.label}</Label>
                  {f.rich ? (
                    <RichTextEditor value={form[f.key] ?? ""} onChange={(html) => update(f.key, html)} ariaLabel={f.label} />
                  ) : f.multiline ? (
                    <Textarea
                      id={f.key}
                      rows={f.rows ?? 3}
                      value={form[f.key] ?? ""}
                      onChange={(e) => update(f.key, e.target.value)}
                    />
                  ) : (
                    <Input
                      id={f.key}
                      value={form[f.key] ?? ""}
                      onChange={(e) => update(f.key, e.target.value)}
                    />
                  )}
                  {f.hint && (
                    <p className="text-[11px] text-muted-foreground">{f.hint}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-end">
        <Button onClick={handleSave} disabled={saving} className="bg-primary hover:bg-primary-glow">
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
          Guardar cambios
        </Button>
      </div>
    </Card>
  );
};
