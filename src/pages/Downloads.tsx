import { Link } from "react-router-dom";
import { Monitor, Smartphone, Download, Globe, ArrowLeft, Scale } from "lucide-react";
import { useBranding, interpolate } from "@/hooks/useBranding";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InstallAppButton } from "@/components/InstallAppButton";
import { downloadUrl } from "@/lib/downloads";
export default function Downloads() {
  const { branding } = useBranding();
  const c = branding.landing_content;
  const t = (s: string) => interpolate(s, { app_title: branding.app_title, app_subtitle: branding.app_subtitle });
  const options = [
    { key: "windows", icon: Monitor, title: c.windows_title, description: c.windows_description, systems: c.windows_systems, image: c.windows_image, label: c.windows_button_label, url: c.install_button_url },
    { key: "android", icon: Smartphone, title: c.android_title, description: c.android_description, systems: c.android_systems, image: c.android_image, label: c.android_button_label, url: c.android_url },
    { key: "pwa", icon: Globe, title: c.pwa_title, description: c.pwa_description, systems: c.pwa_systems, image: c.pwa_image, label: c.pwa_button_label, url: "" },
  ];
  return <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
    <Button asChild variant="ghost" className="mb-8"><Link to="/"><ArrowLeft className="h-4 w-4 mr-2" />Volver al inicio</Link></Button>
    <div className="text-center max-w-2xl mx-auto mb-10"><h1 className="font-serif text-3xl sm:text-4xl mb-4">{t(c.downloads_title)}</h1><p className="text-muted-foreground whitespace-pre-line">{t(c.downloads_description)}</p></div>
    <div className="grid gap-6 lg:grid-cols-3">{options.map(option => {
      const href = downloadUrl(option.url);
      const image = downloadUrl(option.image || branding.logo_url || "");
      return <Card key={option.key} className="p-6 flex flex-col shadow-elegant">
        <div className="h-40 rounded-xl bg-accent/10 flex items-center justify-center mb-6">{image ? <img src={image} alt={t(option.title)} className="h-full w-full object-contain p-4" /> : <Scale className="h-16 w-16 text-accent" />}</div>
        <div className="flex items-center gap-2 mb-3"><option.icon className="h-5 w-5 text-accent shrink-0" /><h2 className="font-serif text-xl">{t(option.title)}</h2></div>
        <p className="text-xs font-medium text-accent mb-4 whitespace-pre-line">{t(option.systems)}</p>
        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line mb-6 flex-1">{t(option.description)}</p>
        {option.key === "pwa" ? <InstallAppButton label={option.label} /> : href ? <Button asChild className="w-full h-auto min-h-10 whitespace-normal"><a href={href} target="_blank" rel="noopener noreferrer"><Download className="h-4 w-4 mr-2 shrink-0" />{option.label}</a></Button> : <><Button disabled className="w-full h-auto min-h-10 whitespace-normal">{option.label}</Button><p className="text-xs text-muted-foreground text-center mt-2">Enlace de descarga pendiente de configuración.</p></>}
      </Card>;
    })}</div>
  </main>;
}
