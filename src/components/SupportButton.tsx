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

export function SupportButton() {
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
        <Button variant="ghost" size="sm" className="h-8 px-2 text-xs text-muted-foreground">Soporte</Button>
      </PopoverTrigger>
      <PopoverContent side="top" align="end" className="w-80 max-w-[calc(100vw-2rem)] max-h-[80dvh] overflow-y-auto" aria-label="Soporte técnico">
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