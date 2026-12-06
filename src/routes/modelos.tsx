import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Editorial } from "@/components/naat/editorial";
import { listProviderStatus } from "@/lib/naat/status.functions";
import { pageHead } from "@/lib/page-head";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/modelos")({
  staticData: { sitemap: true },
  head: () =>
    pageHead("Modelos", "Qué inteligencias puede usar Naat y cuáles están disponibles ahora."),
  component: ModelsPage,
});

function ModelsPage() {
  const { locale } = useI18n();
  const es = locale === "es";
  const status = useServerFn(listProviderStatus);
  const query = useQuery({ queryKey: ["provider-status"], queryFn: () => status() });
  return (
    <Editorial
      kicker={es ? "Transparencia" : "Transparency"}
      title={es ? "Las inteligencias, a la vista." : "The models, in the open."}
      lede={
        es
          ? "Naat no depende de un solo proveedor. Usa las claves configuradas en el servidor y se aparta de las que están en pausa."
          : "Naat does not depend on one provider. It uses the keys configured on the server and steps away from any that are cooling down."
      }
    >
      {query.isPending && <p>{es ? "Consultando disponibilidad…" : "Checking availability…"}</p>}
      {query.isError && (
        <p role="alert">
          {es
            ? "No se pudo leer el estado. La respuesta sigue funcionando con los proveedores sanos."
            : "Status could not be read. Answers still use healthy providers."}
        </p>
      )}
      <ul className="naat-status">
        {(query.data ?? []).map((provider) => (
          <li key={provider.id}>
            <strong>{provider.label}</strong>
            <span>
              {!provider.configured
                ? es
                  ? "Sin clave"
                  : "No key"
                : provider.cooling
                  ? es
                    ? "En pausa"
                    : "Cooling down"
                  : es
                    ? "Disponible"
                    : "Available"}
            </span>
          </li>
        ))}
      </ul>
    </Editorial>
  );
}
