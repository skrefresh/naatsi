import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacidad")({ staticData: { sitemap: true },
  head: () => ({
    links: [{ rel: "canonical", href: "https://naatsi.lovable.app/privacidad" }],
    meta: [
      { property: "og:url", content: "https://naatsi.lovable.app/privacidad" },
      { title: "Aviso de Privacidad — Naat.si" },
      {
        name: "description",
        content:
          "Aviso de Privacidad de NAAT.SI: información que recopilamos, uso de proveedores de inteligencia artificial, cookies, derechos de privacidad y contacto.",
      },
      { property: "og:title", content: "Aviso de Privacidad — Naat.si" },
      {
        property: "og:description",
        content:
          "Cómo NAAT.SI recopila, utiliza y comparte la información de sus usuarios, y las opciones disponibles sobre sus datos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

const sections: Array<{ title: string; body: Array<string | Array<string>> }> = [
  {
    title: "1. Información que podemos recopilar",
    body: [
      "Dependiendo de cómo utilice NAAT, podemos recopilar:",
      [
        "Información proporcionada directamente por el usuario, como nombre, correo electrónico, información de cuenta, preguntas, instrucciones, comentarios y comunicaciones con nosotros.",
        "Contenido de consultas, incluyendo las preguntas que el usuario introduce y la información necesaria para procesarlas.",
        "Información técnica, como dirección IP, tipo de navegador, dispositivo, sistema operativo, idioma, páginas utilizadas, fecha y hora de acceso, registros técnicos y datos relacionados con errores o rendimiento.",
        "Información de uso, como funciones utilizadas, frecuencia de uso, interacciones con respuestas, fuentes consultadas y comentarios sobre la calidad de las respuestas.",
      ],
      "Si en el futuro ofrecemos servicios de pago, determinados datos relacionados con transacciones podrán ser procesados por proveedores de pagos. NAAT no necesariamente almacenará directamente los datos completos de tarjetas de pago.",
    ],
  },
  {
    title: "2. Cómo utilizamos la información",
    body: [
      "Podemos utilizar la información para:",
      [
        "proporcionar y operar NAAT;",
        "procesar preguntas y generar respuestas;",
        "buscar y recuperar información relevante;",
        "comparar resultados provenientes de diferentes tecnologías;",
        "mantener cuentas de usuario;",
        "mejorar la calidad y funcionamiento de la Plataforma;",
        "detectar errores, abuso, fraude y problemas de seguridad;",
        "analizar el rendimiento y uso del servicio;",
        "proporcionar soporte;",
        "desarrollar nuevas funciones;",
        "cumplir obligaciones legales; y",
        "proteger los derechos y seguridad de NAAT, sus usuarios y terceros.",
      ],
    ],
  },
  {
    title: "3. Uso de proveedores de inteligencia artificial y búsqueda",
    body: [
      "Una característica fundamental de NAAT es la utilización de diferentes proveedores tecnológicos.",
      "Para responder una consulta, partes de la pregunta, instrucciones, contexto o información relacionada pueden ser transmitidas a proveedores de inteligencia artificial, búsqueda, infraestructura u otros servicios necesarios para generar la respuesta.",
      "Dependiendo de las funcionalidades utilizadas, estos proveedores pueden incluir servicios de inteligencia artificial, motores de búsqueda, proveedores de alojamiento, bases de datos, analítica y seguridad.",
      "La lista de proveedores puede cambiar a medida que NAAT evoluciona.",
      "Cuando sea razonablemente posible, procuraremos limitar la información enviada a terceros a aquella necesaria para prestar el servicio.",
    ],
  },
  {
    title: "4. No introduzca información innecesariamente sensible",
    body: [
      "Recomendamos que los usuarios no introduzcan en sus consultas información sensible que no sea necesaria.",
      "Esto incluye contraseñas, claves de acceso, números completos de tarjetas bancarias, claves privadas, credenciales, documentos confidenciales u otros datos cuya divulgación pueda ocasionar riesgos.",
    ],
  },
  {
    title: "5. Cookies y tecnologías similares",
    body: [
      "NAAT puede utilizar cookies, almacenamiento local y tecnologías similares para mantener sesiones, recordar preferencias, medir el funcionamiento de la Plataforma, prevenir fraude y comprender cómo se utiliza el servicio.",
      "Cuando la legislación aplicable lo requiera, solicitaremos consentimiento antes de utilizar determinadas cookies o tecnologías no esenciales.",
    ],
  },
  {
    title: "6. Analítica",
    body: [
      "Podemos utilizar servicios de analítica para entender cómo interactúan los usuarios con NAAT.",
      "Estos servicios pueden recopilar información técnica y de uso conforme a sus respectivas políticas y a las configuraciones implementadas por NAAT.",
    ],
  },
  {
    title: "7. Compartir información",
    body: [
      "Podemos compartir información cuando sea razonablemente necesario con:",
      [
        "proveedores de inteligencia artificial;",
        "proveedores de búsqueda;",
        "servicios de alojamiento e infraestructura;",
        "bases de datos y servicios de autenticación;",
        "proveedores de seguridad;",
        "proveedores de analítica;",
        "procesadores de pagos;",
        "asesores profesionales; y",
        "autoridades cuando exista una obligación legal válida.",
      ],
      "No vendemos información personal a terceros a cambio de dinero.",
      "Si nuestras prácticas respecto de publicidad o intercambio de información cambian, actualizaremos este Aviso y proporcionaremos las opciones requeridas por la legislación aplicable.",
    ],
  },
  {
    title: "8. Conservación de información",
    body: [
      "Conservaremos información personal durante el tiempo razonablemente necesario para proporcionar el servicio, mantener seguridad, cumplir obligaciones legales, resolver disputas y hacer valer nuestros acuerdos.",
      "Los períodos de conservación pueden variar dependiendo del tipo de información y de la finalidad para la que se procesa.",
    ],
  },
  {
    title: "9. Seguridad",
    body: [
      "Utilizamos medidas técnicas y organizativas razonables destinadas a proteger la información.",
      "Sin embargo, ningún sistema conectado a Internet puede garantizar seguridad absoluta.",
      "Los usuarios también son responsables de proteger sus contraseñas, dispositivos y credenciales.",
    ],
  },
  {
    title: "10. Transferencias internacionales",
    body: [
      "Debido a la naturaleza global de Internet y de los proveedores tecnológicos utilizados por NAAT, la información puede ser procesada o almacenada en países distintos al país de residencia del usuario.",
      "Cuando sea requerido, adoptaremos mecanismos apropiados para dichas transferencias conforme a la legislación aplicable.",
    ],
  },
  {
    title: "11. Derechos de privacidad",
    body: [
      "Dependiendo del país, estado o región donde resida, el usuario puede tener derechos relacionados con sus datos personales, incluyendo, según corresponda:",
      [
        "solicitar acceso;",
        "solicitar corrección;",
        "solicitar eliminación;",
        "solicitar información sobre el tratamiento;",
        "oponerse o limitar determinados tratamientos;",
        "retirar un consentimiento previamente otorgado; y",
        "solicitar portabilidad de información.",
      ],
      "Estos derechos pueden estar sujetos a excepciones legales.",
      "Las solicitudes podrán enviarse al contacto indicado al final de este Aviso.",
    ],
  },
  {
    title: "12. Privacidad de menores",
    body: [
      "NAAT no está diseñado para recopilar intencionalmente información personal de menores que no puedan proporcionar legalmente su consentimiento.",
      "Si descubrimos que hemos recopilado información de un menor en circunstancias que requieran autorización y ésta no existe, tomaremos las medidas razonables correspondientes conforme a la legislación aplicable.",
    ],
  },
  {
    title: "13. Enlaces y servicios externos",
    body: [
      "Las respuestas de NAAT pueden contener enlaces o referencias a sitios externos.",
      "NAAT no controla las prácticas de privacidad de dichos sitios. El usuario debe consultar las políticas de privacidad correspondientes antes de proporcionarles información personal.",
    ],
  },
  {
    title: "14. Cambios a este Aviso",
    body: [
      "Podemos actualizar este Aviso de Privacidad cuando cambien nuestras prácticas, proveedores, funcionalidades o requisitos legales.",
      "La fecha de la versión vigente aparecerá en la parte superior.",
      "Cuando los cambios sean relevantes, proporcionaremos el aviso que corresponda conforme a la legislación aplicable.",
    ],
  },
  {
    title: "15. Contacto",
    body: [
      "Para preguntas, solicitudes o inquietudes relacionadas con privacidad:",
      "NAAT.SI\nPrivacidad: hola@naat.si\nEntidad responsable: Naat LLC\nDomicilio: 3365 W. Craig Rd., Ste. 5, North Las Vegas, NV 89032",
    ],
  },
];

function PrivacyPage() {
  return (
    <article className="journey-page mx-auto w-full max-w-3xl px-5 py-16 sm:px-6">
      <p className="page-eyebrow">
        Última actualización: 6 de octubre de 2026
      </p>
      <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
        Aviso de Privacidad
      </h1>
      <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground">
        <p>
          En NAAT.SI (“NAAT”, “nosotros”, “nuestro” o “la Plataforma”) reconocemos la importancia de
          proteger la privacidad de nuestros usuarios.
        </p>
        <p>
          Este Aviso explica qué información podemos recopilar, para qué la utilizamos, con quién
          podemos compartirla y qué opciones pueden tener los usuarios respecto de sus datos.
        </p>
      </div>

      <details className="mt-10 border-y border-border py-5"><summary className="cursor-pointer text-sm font-semibold text-brand">Contenido del aviso</summary><nav className="mt-4 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">{sections.map((section, index) => <a key={section.title} href={`#privacy-${index}`} className="hover:text-brand">{section.title}</a>)}</nav></details>
      <div className="mt-12 space-y-10">
        {sections.map((section, index) => (
          <section id={`privacy-${index}`} key={section.title} className="scroll-mt-28 border-t border-border pt-6">
            <h2 className="text-lg font-semibold tracking-tight">{section.title}</h2>
            <div className="mt-3 space-y-3 text-base leading-relaxed text-muted-foreground">
              {section.body.map((block, i) =>
                Array.isArray(block) ? (
                  <ul key={i} className="list-disc space-y-1.5 pl-6">
                    {block.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p key={i} className="whitespace-pre-line">
                    {block}
                  </p>
                ),
              )}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
