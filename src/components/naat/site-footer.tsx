import { Link } from "@tanstack/react-router";
import { NaatLogo } from "./logo";
import { useI18n } from "@/lib/i18n";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SiteFooter() {
  const { t, locale } = useI18n();

  return (
    <footer className="site-footer border-t border-border bg-card/30">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <NaatLogo size="lg" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">{t("footer.tagline")}</p>
          <a href="mailto:hola@naat.si" className="mt-5 inline-flex items-center gap-2 text-sm text-foreground">hola@naat.si <ArrowUpRight className="h-4 w-4 text-brand" /></a>
        </div>
        <nav aria-label="Naat" className="flex flex-col gap-4 text-sm text-muted-foreground">
          <span className="mb-2 text-xs font-semibold text-foreground">NAAT.SI</span>
          <Link to="/" className="hover:text-foreground">{t("nav.search")}</Link>
          <Link to="/como-funciona" className="hover:text-foreground">
            {t("nav.how")}
          </Link>
          <Link to="/sobre" className="hover:text-foreground">
            {t("nav.about")}
          </Link>
        </nav>
        <nav aria-label="Legal" className="flex flex-col gap-4 text-sm text-muted-foreground">
          <span className="mb-2 text-xs font-semibold text-foreground">{locale === 'es' ? 'TRANSPARENCIA' : 'TRANSPARENCY'}</span>
          <Link to="/privacidad" className="hover:text-foreground">
            {t("footer.privacy")}
          </Link>
          <Link to="/terminos" className="hover:text-foreground">
            {t("footer.terms")}
          </Link>
        </nav>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-5 text-xs text-muted-foreground sm:px-6">
        <span>© {new Date().getFullYear()} Naat.si — {t("footer.rights")}</span>
        <Button variant="ghost" size="sm" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>{locale === 'es' ? 'Volver arriba' : 'Back to top'}<ArrowUpRight className="h-4 w-4" /></Button>
      </div>
    </footer>
  );
}
