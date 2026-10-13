import { CheckCircle2, Mail, Rocket } from "lucide-react";
import { Link } from '@tanstack/react-router';
import { useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

const CONTACT_EMAIL = "hola@naat.si";
const emailSchema = z.string().trim().email().max(255);

export function SubscribeBox() {
  const { t, locale } = useI18n();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "ok" | "invalid" | "error">("idle");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return setState("invalid");
    setState("busy");
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email: parsed.data.toLowerCase(), locale });
    // A duplicate email means they're already subscribed — treat as success.
    setState(!error || error.code === "23505" ? "ok" : "error");
  }

  return (
    <section id="suscribirse" className="py-4">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <span className="inline-flex items-center gap-2 text-xs font-bold text-brand">
          <Rocket className="h-3.5 w-3.5" /> {t("sub.badge")}
        </span>
        <h2 className="mt-4 font-display text-xl font-semibold sm:text-2xl">{t("sub.title")}</h2>
        <p className="mt-3 text-sm text-muted-foreground">{t("sub.body")}</p>

        {state === "ok" ? (
          <p className="mt-8 flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-5 w-5 text-verified" /> {t("sub.ok")}
          </p>
        ) : (
          <form onSubmit={submit} className="mt-8 flex w-full max-w-md flex-col gap-2 sm:flex-row">
            <Input
              type="email"
              required
              maxLength={255}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (state !== "busy") setState("idle");
              }}
              placeholder={t("sub.placeholder")}
              aria-label={t("sub.placeholder")}
              className="h-11 border-primary-foreground/20 bg-background text-foreground"
            />
            <Button type="submit" disabled={state === "busy"} className="h-11 bg-brand px-6 text-brand-foreground hover:bg-brand/90">
              {t("sub.button")}
            </Button>
          </form>
        )}
        {state === "invalid" && <p className="mt-2 text-sm text-warning">{t("sub.invalid")}</p>}
        {state === "error" && <p className="mt-2 text-sm text-warning">{t("sub.error")}</p>}
        <p className="mt-3 text-xs text-muted-foreground">{locale === 'es' ? 'Solo novedades de NAAT. Consulta nuestro ' : 'NAAT updates only. Read our '}<Link to="/privacidad" className="underline underline-offset-4">{locale === 'es' ? 'aviso de privacidad' : 'privacy notice'}</Link>.</p>

        <p className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
          <Mail className="h-4 w-4" /> {t("sub.contact")}{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold text-foreground underline-offset-4 hover:underline">
            {CONTACT_EMAIL}
          </a>
        </p>
      </div>
    </section>
  );
}
