import { defaultPrivacyTitle, defaultPrivacyDate, defaultPrivacyContent, defaultTermsTitle, defaultTermsDate, defaultTermsContent } from "@/lib/legal-content";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface LandingContent {
  hero_register_label: string;
  directory_cta_badge: string;
  directory_cta_title: string;
  directory_cta_description: string;
  directory_cta_label: string;
  footer_privacy_label: string;
  footer_terms_label: string;
  footer_support_label: string;
  hero_payment_label: string;
  legal_back_label: string;
  contact_error_message: string;
  contact_notification_warning: string;
  privacy_title: string;
  privacy_date: string;
  privacy_content: string;
  terms_title: string;
  terms_date: string;
  terms_content: string;

  header_login_button: string;
  hero_title: string;
  hero_subtitle: string;
  hero_description: string;
  hero_cta_primary: string;
  hero_cta_secondary: string;
  features_title: string;
  feature_1_title: string;
  feature_1_desc: string;
  feature_2_title: string;
  feature_2_desc: string;
  feature_3_title: string;
  feature_3_desc: string;
  feature_4_title: string;
  feature_4_desc: string;
  why_title: string;
  why_paragraph_1: string;
  why_paragraph_2: string;
  contact_title: string;
  contact_subtitle: string;
  contact_first_name_label: string;
  contact_last_name_label: string;
  contact_email_label: string;
  contact_message_label: string;
  contact_message_placeholder: string;
  contact_submit_label: string;
  contact_success_message: string;
  footer_text: string;
  directory_button_label: string;
  directory_button_url: string;
  install_button_label: string;
  install_button_url: string;
  downloads_title: string;
  downloads_description: string;
  windows_title: string;
  windows_description: string;
  windows_systems: string;
  windows_image: string;
  windows_button_label: string;
  android_title: string;
  android_description: string;
  android_systems: string;
  android_image: string;
  android_button_label: string;
  android_url: string;
  pwa_title: string;
  pwa_description: string;
  pwa_systems: string;
  pwa_image: string;
  pwa_button_label: string;


}

export const defaultLandingContent: LandingContent = {
  hero_register_label: "Registrarse — 15 días gratis",
  directory_cta_badge: "Directorio profesional verificado",
  directory_cta_title: "¿Necesitas un abogado en Venezuela?",
  directory_cta_description: "Encuentra profesionales del derecho en tu estado, con datos de contacto directo por WhatsApp y correo. Asesoría jurídica confiable cerca de ti, en cualquier región del país.",
  directory_cta_label: "Ver Directorio de Abogados",
  footer_privacy_label: "Política de privacidad",
  footer_terms_label: "Términos y condiciones",
  footer_support_label: "Soporte",
  hero_payment_label: "Reportar pago",
  legal_back_label: "Volver",
  contact_error_message: "No se pudo enviar el contacto. Inténtelo nuevamente.",
  contact_notification_warning: "Su contacto quedó guardado, pero el aviso a Telegram no pudo entregarse.",
  privacy_title: defaultPrivacyTitle,
  privacy_date: defaultPrivacyDate,
  privacy_content: defaultPrivacyContent,
  terms_title: defaultTermsTitle,
  terms_date: defaultTermsDate,
  terms_content: defaultTermsContent,

  header_login_button: "Ingresar",
  hero_title: "",
  hero_subtitle: "",
  hero_description:
    "La plataforma todo-en-uno diseñada para abogados modernos. Centralice clientes, expedientes, agenda y escritos en un solo lugar — con la ayuda de un asistente jurídico de inteligencia artificial. Ahorre horas de trabajo administrativo y dedique más tiempo a lo que realmente importa: defender a sus clientes.",
  hero_cta_primary: "Ingresar a la aplicación",
  hero_cta_secondary: "Solicitar la aplicación",
  features_title: "Todo lo que su despacho necesita",
  feature_1_title: "Gestión de clientes",
  feature_1_desc: "Toda la información de sus clientes centralizada y accesible.",
  feature_2_title: "Expedientes digitales",
  feature_2_desc: "Organice cada caso con escritos, plazos y documentos.",
  feature_3_title: "Agenda inteligente",
  feature_3_desc: "No vuelva a perder una audiencia o cita importante.",
  feature_4_title: "Asistente con IA",
  feature_4_desc: "Redacte escritos y consulte normativa con apoyo de inteligencia artificial.",
  why_title: "Por qué los abogados eligen {app_title}",
  why_paragraph_1:
    "En la práctica jurídica, cada minuto cuenta y cada documento importa. Perder un plazo, traspapelar un expediente o no encontrar a tiempo la información de un cliente puede tener consecuencias graves.",
  why_paragraph_2:
    "{app_title} le ofrece orden, seguridad y eficiencia: sus datos protegidos en la nube, accesibles desde cualquier dispositivo, con búsqueda inmediata por número de cédula y un asistente con IA que le ayuda a redactar y consultar más rápido.",
  contact_title: "Solicite acceso a la aplicación",
  contact_subtitle: "Déjenos sus datos y nos pondremos en contacto para crearle su cuenta.",
  contact_first_name_label: "Nombre",
  contact_last_name_label: "Apellido",
  contact_email_label: "Email (opcional)",
  contact_message_label: "Mensaje",
  contact_message_placeholder: "Cuéntenos sobre su despacho y cómo podemos ayudarle…",
  contact_submit_label: "Enviar solicitud",
  contact_success_message: "Mensaje enviado. Nos pondremos en contacto pronto.",
  footer_text: "© {year} {app_title} — {app_subtitle}",
  directory_button_label: "",

  directory_button_url: "",
  install_button_label: "Descargar App",
  install_button_url: "",
  downloads_title: "Descargue CenterLex",
  downloads_description: "Elija la opción adecuada para su dispositivo y lleve su oficina jurídica con usted.",
  windows_title: "CenterLex para Windows",
  windows_description: "Acceda a CenterLex desde su computadora con la versión disponible en Microsoft Store. La tienda le indicará los requisitos y los pasos de instalación.",
  windows_systems: "Computadoras con Windows · Microsoft Store",
  windows_image: "",
  windows_button_label: "Descargar para Windows",
  android_title: "CenterLex para Android",
  android_description: "Descargue el archivo APK proporcionado por CenterLex e instálelo en Android. Esta versión abre la aplicación web en una ventana integrada y requiere conexión a internet. Instale únicamente archivos de confianza; Android puede solicitar autorización para instalar desde su navegador.",
  android_systems: "Teléfonos y tabletas Android · Archivo APK",
  android_image: "",
  android_button_label: "Descargar para Android",
  android_url: "",
  pwa_title: "CenterLex en su teléfono",
  pwa_description: "Añada CenterLex a su pantalla de inicio, con su nombre e icono, sin descargar un APK. El navegador solicita confirmar la instalación; si no ofrece el aviso automático, verá instrucciones para hacerlo manualmente. Requiere conexión a internet.",
  pwa_systems: "Android (Chrome) · iPhone y iPad (Safari)",
  pwa_image: "",
  pwa_button_label: "Instalar en tu teléfono móvil",

};


export interface Branding {
  app_title: string;
  app_subtitle: string;
  meta_description: string;
  meta_author: string;
  og_title: string | null;
  logo_url: string | null;
  favicon_url: string | null;
  disabled_account_text: string | null;
  landing_content: LandingContent;
}

const defaults: Branding = {
  app_title: "Lex Office",
  app_subtitle: "Servicios Jurídicos",
  meta_description: "Plataforma de administración para oficinas de servicios jurídicos.",
  meta_author: "Lex Office",
  og_title: null,
  logo_url: null,
  favicon_url: null,
  disabled_account_text: null,
  landing_content: defaultLandingContent,
};

interface Ctx {
  branding: Branding;
  loading: boolean;
  refresh: () => Promise<void>;
}

const BrandingContext = createContext<Ctx>({ branding: defaults, loading: true, refresh: async () => {} });

const setMeta = (name: string, content: string, attr: "name" | "property" = "name") => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const setFavicon = (url: string | null) => {
  const href = url || "/favicon.ico";
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.href = href;
};

export const BrandingProvider = ({ children }: { children: ReactNode }) => {
  const [branding, setBranding] = useState<Branding>(defaults);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    const { data } = await supabase
      .from("app_settings")
      .select("*")
      .limit(1)
      .maybeSingle();
    if (data) {
      const merged: Branding = {
        ...defaults,
        ...data,
        landing_content: {
          ...defaultLandingContent,
          ...((data as any).landing_content ?? {}),
        },
      } as Branding;
      setBranding(merged);
    }
    setLoading(false);
  };

  useEffect(() => { refresh(); }, []);

  useEffect(() => {
    document.title = branding.app_title;
    setMeta("description", branding.meta_description);
    setMeta("author", branding.meta_author);
    setMeta("og:title", branding.og_title || branding.app_title, "property");
    setMeta("og:description", branding.meta_description, "property");
    setFavicon(branding.favicon_url);
  }, [branding]);

  return (
    <BrandingContext.Provider value={{ branding, loading, refresh }}>
      {children}
    </BrandingContext.Provider>
  );
};

export const useBranding = () => useContext(BrandingContext);

/** Replace tokens like {app_title}, {app_subtitle}, {year} in landing texts. */
export const interpolate = (
  text: string,
  vars: Record<string, string | number>,
): string =>
  text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
