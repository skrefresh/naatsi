import { Link } from "@tanstack/react-router";
import { NaatLogo } from "./logo";
import { useI18n } from "@/lib/i18n";

export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="mt-20 border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div>
          <NaatLogo size="md" />
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">{t("footer.tagline")}</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link to="/como-funciona" className="hover:text-foreground">
            {t("nav.how")}
          </Link>
          <Link to="/sobre" className="hover:text-foreground">
            {t("nav.about")}
          </Link>
          <Link to="/privacidad" className="hover:text-foreground">
            {t("footer.privacy")}
          </Link>
          <Link to="/terminos" className="hover:text-foreground">
            {t("footer.terms")}
          </Link>
        </nav>
      </div>
      <div className="border-t border-border px-4 py-4 text-center text-xs text-muted-foreground sm:px-6">
        © {new Date().getFullYear()} Naat.si — {t("footer.rights")}
      </div>
    </footer>
  );
}
