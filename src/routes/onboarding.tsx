import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useAccount } from "@/components/naat/account-provider";
import { updateProfile } from "@/lib/account.functions";
import { pageHead } from "@/lib/page-head";
import { useI18n } from "@/lib/i18n";

export const ONBOARDING_KEY = "naat-onboarding";

export const Route = createFileRoute("/onboarding")({
  staticData: { sitemap: false },
  head: () => pageHead("Empieza", "Tres pasos para dejar Naat a tu medida.", true),
  component: OnboardingPage,
});

const interests = ["México", "Economía", "Ciencia", "Derechos", "Tecnología", "Viajes"];

function OnboardingPage() {
  const { locale, setLocale } = useI18n();
  const es = locale === "es";
  const navigate = useNavigate();
  const account = useAccount();
  const save = useServerFn(updateProfile);
  const [step, setStep] = useState(0);
  const [country, setCountry] = useState("México");
  const [language, setLanguage] = useState<"es" | "en">(locale === "en" ? "en" : "es");
  const [picked, setPicked] = useState<string[]>(["México"]);

  function finish() {
    localStorage.setItem(ONBOARDING_KEY, JSON.stringify({ country, language, interests: picked }));
    setLocale(language);
    if (account.user) {
      void save({
        data: {
          displayName: account.displayName || "Naat",
          bio: account.bio,
          country,
          preferredLanguage: language,
        },
      }).catch(() => undefined);
    }
    void navigate({ to: "/" });
  }

  return (
    <main className="naat-onboard">
      <p className="naat-kicker">{es ? `Paso ${step + 1} de 3` : `Step ${step + 1} of 3`}</p>
      {step === 0 && (
        <>
          <h1>{es ? "¿Desde dónde preguntas?" : "Where are you asking from?"}</h1>
          <label>
            {es ? "País o región" : "Country or region"}
            <input
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              maxLength={80}
            />
          </label>
        </>
      )}
      {step === 1 && (
        <>
          <h1>{es ? "Idioma de la interfaz." : "Interface language."}</h1>
          <div className="naat-choice">
            <button
              type="button"
              aria-pressed={language === "es"}
              onClick={() => setLanguage("es")}
            >
              Español
            </button>
            <button
              type="button"
              aria-pressed={language === "en"}
              onClick={() => setLanguage("en")}
            >
              English
            </button>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <h1>{es ? "Qué te importa." : "What you care about."}</h1>
          <div className="naat-choice">
            {interests.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={picked.includes(item)}
                onClick={() =>
                  setPicked((current) =>
                    current.includes(item)
                      ? current.filter((value) => value !== item)
                      : [...current, item],
                  )
                }
              >
                {item}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="naat-onboard-nav">
        {step > 0 && (
          <button type="button" onClick={() => setStep((value) => value - 1)}>
            {es ? "Atrás" : "Back"}
          </button>
        )}
        {step < 2 ? (
          <button type="button" onClick={() => setStep((value) => value + 1)}>
            {es ? "Seguir" : "Continue"}
          </button>
        ) : (
          <button type="button" onClick={finish}>
            {es ? "Entrar a Naat" : "Enter Naat"}
          </button>
        )}
      </div>
    </main>
  );
}
