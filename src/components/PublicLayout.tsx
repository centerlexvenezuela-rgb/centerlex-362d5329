import { Link, Outlet } from "react-router-dom";
import { Scale, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SupportButton } from "@/components/SupportButton";
import { useBranding, interpolate } from "@/hooks/useBranding";
export const PublicLayout = () => {
  const { branding } = useBranding();
  const c = branding.landing_content;
  const t = (text: string) => interpolate(text, { app_title: branding.app_title, app_subtitle: branding.app_subtitle, year: new Date().getFullYear() });
  return <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`h-10 w-10 rounded flex items-center justify-center overflow-hidden ${branding.logo_url ? "" : "bg-gradient-gold shadow-gold"}`}>
              {branding.logo_url ? (
                <img src={branding.logo_url} alt={branding.app_title} className="h-full w-full object-contain" />
              ) : (
                <Scale className="h-5 w-5 text-primary" />
              )}
            </div>
            <div>
              <p className="font-serif text-base sm:text-lg leading-tight">{branding.app_title}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground">{branding.app_subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm"><Link to="/descargas"><Download className="h-4 w-4 mr-1.5" />{c.install_button_label || "Descargar App"}</Link></Button>
          </div>

        </div>
      </header>

<div className="flex-1"><Outlet /></div>
      <footer className="border-t bg-card">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 text-center text-xs text-muted-foreground">
          <div className="mb-5 flex justify-center">
            <SupportButton variant="footer" label={c.footer_support_label} />
          </div>
          <div>{t(c.footer_text)}</div>
          <div className="mt-1.5 flex items-center justify-center gap-3 text-[11px]">
            <Link to="/privacidad" className="hover:text-accent transition-colors">{c.footer_privacy_label}</Link>
            <span className="opacity-40">·</span>
            <Link to="/terminos" className="hover:text-accent transition-colors">{c.footer_terms_label}</Link>
          </div>
        </div>
      </footer>
</div>;
};
