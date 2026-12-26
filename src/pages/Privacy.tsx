import DOMPurify from "dompurify";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBranding } from "@/hooks/useBranding";

const Privacy = () => {
  const { branding } = useBranding();
  const c = branding.landing_content;
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <h1 className="font-serif text-base sm:text-lg">{branding.app_title}</h1>
          <Button asChild variant="ghost" size="sm">
            <Link to="/"><ArrowLeft className="h-4 w-4 mr-1.5" /> {c.legal_back_label}</Link>
          </Button>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <article className="prose prose-slate max-w-none">
          <h1 className="font-serif text-3xl sm:text-4xl mb-2">{c.privacy_title}</h1>
          <p className="text-sm text-muted-foreground mb-8">{c.privacy_date}</p>
          <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(c.privacy_content) }} />
        </article>
      </main>
      <footer className="border-t bg-card">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {branding.app_title}
        </div>
      </footer>
    </div>
  );
};

export default Privacy;
