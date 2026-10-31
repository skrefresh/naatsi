import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/terminos")({ staticData: { sitemap: true },
  head: () => ({
    links: [{ rel: "canonical", href: "https://naatsi.lovable.app/terminos" }],
    meta: [
      { property: "og:url", content: "https://naatsi.lovable.app/terminos" },
      { title: "Términos y Condiciones de Uso — Naat.si" },
      {
        name: "description",
        content:
          "Términos y Condiciones de uso de NAAT.SI: inteligencia artificial, fuentes de terceros, responsabilidad del usuario, propiedad intelectual y contacto.",
      },
      { property: "og:title", content: "Términos y Condiciones de Uso — Naat.si" },
      {
        property: "og:description",
        content:
          "Condiciones que regulan el acceso y uso de la plataforma NAAT.SI y sus servicios de inteligencia artificial.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TermsPage,
});

const sections: Array<{ title: string; body: Array<string | Array<string>> }> = [
  {
    title: "1. Descripción del servicio",
    body: [
      "NAAT es una plataforma tecnológica que utiliza sistemas de inteligencia artificial, motores de búsqueda, fuentes de información disponibles en Internet y otros proveedores tecnológicos para ayudar a los usuarios a encontrar, analizar, comparar y sintetizar información.",
      "NAAT puede consultar o utilizar diferentes modelos, proveedores, fuentes y tecnologías para generar una respuesta consolidada.",
      "Las funcionalidades disponibles pueden cambiar, ampliarse, limitarse o suspenderse en cualquier momento.",
    ],
  },
  {
    title: "2. Inteligencia artificial y exactitud de la información",
    body: [
      "Las respuestas generadas o presentadas por NAAT pueden ser producidas total o parcialmente mediante sistemas de inteligencia artificial.",
      "La inteligencia artificial puede cometer errores, interpretar incorrectamente una pregunta, utilizar información incompleta o desactualizada, generar conclusiones incorrectas o presentar información que parezca correcta pero no lo sea.",
      "Por esta razón, NAAT no garantiza que las respuestas sean exactas, completas, actuales o adecuadas para un propósito específico.",
      "El usuario debe verificar independientemente cualquier información importante antes de tomar decisiones basadas en ella.",
    ],
  },
  {
    title: "3. Fuentes y contenido de terceros",
    body: [
      "NAAT puede mostrar, resumir, citar, enlazar o utilizar información procedente de sitios web, motores de búsqueda, modelos de inteligencia artificial, bases de datos y otros servicios de terceros.",
      "NAAT no controla necesariamente esos servicios y no garantiza la disponibilidad, exactitud, seguridad, legalidad o contenido de sitios o servicios externos.",
      "Los nombres, marcas y contenidos pertenecientes a terceros continúan siendo propiedad de sus respectivos titulares.",
    ],
  },
  {
    title: "4. No constituye asesoría profesional",
    body: [
      "La información proporcionada por NAAT tiene fines informativos y educativos generales.",
      "Salvo que se indique expresamente lo contrario, ninguna respuesta debe considerarse asesoría médica, legal, financiera, fiscal, contable, de inversión u otra asesoría profesional.",
      "Para decisiones importantes, el usuario debe consultar a un profesional debidamente cualificado.",
      "En situaciones de emergencia, NAAT no debe utilizarse como sustituto de los servicios profesionales o de emergencia correspondientes.",
    ],
  },
  {
    title: "5. Responsabilidad del usuario",
    body: [
      "El usuario es responsable de las preguntas, instrucciones, archivos, textos y demás información que introduzca en NAAT.",
      "El usuario se compromete a no utilizar la Plataforma para:",
      [
        "realizar actividades ilegales o fraudulentas;",
        "vulnerar derechos de propiedad intelectual o privacidad de terceros;",
        "intentar acceder sin autorización a sistemas, cuentas o información;",
        "introducir malware, código malicioso o mecanismos destinados a afectar el funcionamiento de la Plataforma;",
        "interferir deliberadamente con la seguridad o disponibilidad de NAAT;",
        "utilizar automatizaciones, bots o mecanismos de extracción masiva no autorizados;",
        "hacerse pasar por otra persona o entidad; o",
        "utilizar NAAT de manera contraria a la legislación aplicable.",
      ],
      "NAAT podrá limitar o suspender el acceso cuando detecte un uso abusivo, fraudulento, ilegal o perjudicial.",
    ],
  },
  {
    title: "6. Información confidencial y datos sensibles",
    body: [
      "Los usuarios no deben introducir información que no estén autorizados a compartir.",
      "Recomendamos no introducir contraseñas, números completos de tarjetas de crédito, claves privadas, credenciales de acceso, números de identificación altamente sensibles u otra información confidencial que no sea necesaria para realizar una consulta.",
      "Las consultas pueden ser procesadas mediante proveedores tecnológicos externos conforme se explica en nuestro Aviso de Privacidad.",
    ],
  },
  {
    title: "7. Cuentas de usuario",
    body: [
      "Algunas funciones de NAAT pueden requerir la creación de una cuenta.",
      "El usuario es responsable de mantener la confidencialidad de sus credenciales y de las actividades realizadas desde su cuenta.",
      "El usuario deberá proporcionar información razonablemente exacta y mantenerla actualizada cuando corresponda.",
    ],
  },
  {
    title: "8. Propiedad intelectual",
    body: [
      "La plataforma NAAT, incluyendo su software, diseño, identidad visual, logotipos, marcas, interfaces, elementos gráficos y tecnología propia, está protegida por las leyes de propiedad intelectual aplicables.",
      "Estos Términos no transfieren al usuario ningún derecho de propiedad sobre NAAT.",
      "El contenido de terceros seguirá sujeto a los derechos y condiciones de sus respectivos titulares.",
    ],
  },
  {
    title: "9. Comentarios y sugerencias",
    body: [
      "Si un usuario proporciona voluntariamente comentarios, sugerencias o ideas relacionadas con mejoras de NAAT, podremos utilizarlos para desarrollar y mejorar la Plataforma, siempre sujeto a la legislación aplicable y a nuestro Aviso de Privacidad.",
    ],
  },
  {
    title: "10. Disponibilidad del servicio",
    body: [
      "No garantizamos que NAAT funcione de forma ininterrumpida o libre de errores.",
      "El servicio puede experimentar mantenimiento, interrupciones, limitaciones de capacidad, errores de proveedores externos u otros eventos fuera de nuestro control.",
      "Podemos modificar, suspender o descontinuar funciones cuando sea razonablemente necesario.",
    ],
  },
  {
    title: "11. Limitación de responsabilidad",
    body: [
      "En la máxima medida permitida por la legislación aplicable, NAAT y la entidad que lo opere no serán responsables por pérdidas o daños derivados exclusivamente de la confianza depositada en respuestas generadas por inteligencia artificial, información de terceros, interrupciones del servicio o decisiones tomadas por el usuario sin realizar una verificación razonable.",
      "Nada de lo establecido en estos Términos excluirá o limitará responsabilidades que legalmente no puedan excluirse o limitarse.",
    ],
  },
  {
    title: "12. Servicios de pago",
    body: [
      "NAAT podrá ofrecer en el futuro planes gratuitos, suscripciones, servicios premium u otras funciones de pago.",
      "Las condiciones específicas, precios, renovaciones y políticas de cancelación aplicables serán mostradas antes de que el usuario complete una compra.",
    ],
  },
  {
    title: "13. Menores de edad",
    body: [
      "NAAT no está dirigido a menores que no tengan la edad legal necesaria para consentir el tratamiento de sus datos o aceptar estos Términos conforme a la legislación aplicable, salvo que exista autorización válida de un padre, madre o tutor cuando sea requerida.",
    ],
  },
  {
    title: "14. Modificaciones",
    body: [
      "Podremos actualizar estos Términos para reflejar cambios en el servicio, tecnología, legislación o prácticas comerciales.",
      "Cuando los cambios sean relevantes, podremos proporcionar un aviso razonable conforme corresponda.",
      "La fecha de la última actualización aparecerá al comienzo de este documento.",
    ],
  },
  {
    title: "15. Legislación y jurisdicción",
    body: [
      "La legislación aplicable y jurisdicción correspondiente dependerán de la entidad legal que opere NAAT y serán especificadas antes del lanzamiento comercial definitivo de la Plataforma.",
    ],
  },
  {
    title: "16. Contacto",
    body: [
      "Para preguntas relacionadas con estos Términos y Condiciones:",
      "NAAT.SI\nCorreo electrónico: hola@naat.si\nEntidad operadora: Naat LLC\nDomicilio: 3365 W. Craig Rd., Ste. 5, North Las Vegas, NV 89032",
    ],
  },
];

function TermsPage() {
  return (
    <article className="journey-page mx-auto w-full max-w-3xl px-5 py-16 sm:px-6">
      <p className="page-eyebrow">
        Última actualización: 6 de octubre de 2026
      </p>
      <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
        Términos y Condiciones de Uso
      </h1>
      <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground">
        <p>
          Bienvenido a NAAT.SI (“NAAT”, “nosotros”, “nuestro” o “la Plataforma”). Estos Términos y
          Condiciones regulan el acceso y uso del sitio web NAAT.SI, así como de sus servicios,
          herramientas, funciones y tecnologías relacionadas.
        </p>
        <p>
          Al acceder, consultar o utilizar NAAT.SI, usted acepta estos Términos y Condiciones. Si no
          está de acuerdo con ellos, deberá abstenerse de utilizar la Plataforma.
        </p>
      </div>

      <details className="mt-10 border-y border-border py-5"><summary className="cursor-pointer text-sm font-semibold text-brand">Contenido de los términos</summary><nav className="mt-4 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">{sections.map((section, index) => <a key={section.title} href={`#terms-${index}`} className="hover:text-brand">{section.title}</a>)}</nav></details>
      <div className="mt-12 space-y-10">
        {sections.map((section, index) => (
          <section id={`terms-${index}`} key={section.title} className="scroll-mt-28 border-t border-border pt-6">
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
