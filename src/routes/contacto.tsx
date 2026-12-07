import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Editorial } from "@/components/naat/editorial";
import { pageHead } from "@/lib/page-head";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/contacto")({
  staticData: { sitemap: true },
  head: () => pageHead("Contacto", "Escribe a Naat en hola@naat.si."),
  component: ContactPage,
});

function ContactPage() {
  const { locale } = useI18n();
  const es = locale === "es";
  const [sent, setSent] = useState(false);
  return (
    <Editorial
      kicker={es ? "Contacto" : "Contact"}
      title={es ? "Escríbenos." : "Write to us."}
      lede={
        es
          ? "Prensa, errores graves y alianzas llegan a la misma mesa."
          : "Press, serious errors, and partnerships reach the same desk."
      }
    >
      <p>
        <a href="mailto:hola@naat.si">hola@naat.si</a>
      </p>
      <form
        className="naat-form"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const body = `${data.get("message")}\n\n${data.get("name")} <${data.get("email")}>`;
          window.location.href = `mailto:hola@naat.si?subject=${encodeURIComponent("Naat")}&body=${encodeURIComponent(body)}`;
          setSent(true);
        }}
      >
        <label>
          {es ? "Nombre" : "Name"}
          <input name="name" required maxLength={80} />
        </label>
        <label>
          {es ? "Correo" : "Email"}
          <input name="email" type="email" required maxLength={120} />
        </label>
        <label>
          {es ? "Mensaje" : "Message"}
          <textarea name="message" required maxLength={2000} rows={5} />
        </label>
        <button type="submit">{es ? "Abrir correo" : "Open email"}</button>
      </form>
      {sent && (
        <p role="status">
          {es
            ? "Si tu cliente de correo no se abrió, escribe directo a hola@naat.si."
            : "If your mail app did not open, write directly to hola@naat.si."}
        </p>
      )}
    </Editorial>
  );
}
