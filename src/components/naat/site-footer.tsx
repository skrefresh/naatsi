import { Link } from "@tanstack/react-router";
import { NaatLogo } from "./logo";
import { useI18n } from "@/lib/i18n";

export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="mt-24 border-t border-border bg-card/60">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <NaatLogo size="sm" />
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">{t("footer.tagline")}</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link to="/como-funciona" className="hover:text-foreground">
            {t("nav.how")}
          </Link>
          <Link to="/sobre" className="hover:text-foreground">
            {t("nav.about")}
          </Link>
          <span>{t("footer.privacy")}</span>
          <span>{t("footer.terms")}</span>
        </nav>
      </div>
      <div className="border-t border-border/70 px-4 py-4 text-center text-xs text-muted-foreground sm:px-6">
        © {new Date().getFullYear()} Naat.si — {t("footer.rights")}
      </div>
    </footer>
  );
}
