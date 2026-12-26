import { useId, useState } from "react";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={cn("h-4 w-4 shrink-0", className)}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

type SupportVariant = "inline" | "footer" | "panel";

const triggerClasses: Record<SupportVariant, string> = {
  inline: "h-9 bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp-hover px-4 text-sm",
  footer: "h-14 rounded-full bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp-hover px-6 text-base shadow-elegant",
  panel: "h-14 w-full sm:w-auto rounded-lg bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp-hover px-8 text-lg",
};

export function SupportButton({ variant = "inline", label }: { variant?: SupportVariant; label?: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setFailure("");
    try {
      const { data, error } = await supabase.functions.invoke("support-request", { body: { message, whatsapp } });
      if (error) {
        const details = error instanceof FunctionsHttpError
          ? await error.context.json().catch(() => null) : null;
        throw new Error(details?.error ?? "No se pudo enviar la consulta. Inténtelo nuevamente.");
      }
      if (!data?.ok) throw new Error(data?.error ?? "No se pudo enviar la consulta.");
      toast.success("Consulta enviada. Soporte se pondrá en contacto por WhatsApp.");
      setMessage("");
      setWhatsapp("");
      setOpen(false);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : "No se pudo enviar la consulta.");
    } finally { setSending(false); }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" className={triggerClasses[variant]}>
          <WhatsAppIcon className={variant === "inline" ? undefined : "!h-6 !w-6"} />
          {label ?? (variant === "panel" ? "Soporte Técnico" : "Soporte")}
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" align={variant === "footer" ? "center" : "end"} className="w-80 max-w-[calc(100vw-2rem)] max-h-[80dvh] overflow-y-auto" aria-label="Soporte técnico">
        <h2 className="font-serif text-lg mb-3">Soporte técnico</h2>
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-message`}>Consulta</Label>
            <Textarea id={`${id}-message`} required minLength={5} maxLength={1500} rows={4} value={message} onChange={event => setMessage(event.target.value)} disabled={sending} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${id}-whatsapp`}>WhatsApp</Label>
            <Input id={`${id}-whatsapp`} type="tel" autoComplete="tel" required maxLength={40} placeholder="+58 414 1234567" value={whatsapp} onChange={event => setWhatsapp(event.target.value)} disabled={sending} />
          </div>
          {failure && <p role="alert" className="text-sm text-destructive">{failure}</p>}
          <Button type="submit" size="sm" disabled={sending} className="w-full">
            {sending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}Enviar
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
