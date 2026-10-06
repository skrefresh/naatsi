import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { NaatLogo } from "./logo";
import { LocaleSwitch } from "./locale-switch";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const linkClass =
  "border-b border-transparent py-1 text-sm font-semibold text-muted-foreground transition-colors hover:border-foreground hover:text-foreground";

export function SiteHeader() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  const nav = (
    <>
      <Link to="/" className={linkClass} activeProps={{ className: cn(linkClass, "text-foreground") }}>
        {t("nav.search")}
      </Link>
      <Link
        to="/como-funciona"
        className={linkClass}
        activeProps={{ className: cn(linkClass, "text-foreground") }}
      >
        {t("nav.how")}
      </Link>
      <Link to="/sobre" className={linkClass} activeProps={{ className: cn(linkClass, "text-foreground") }}>
        {t("nav.about")}
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6">
        <Link to="/" aria-label="Naat.si">
          <NaatLogo size="md" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">{nav}</nav>

        <div className="hidden items-center gap-2 md:flex">
          <LocaleSwitch />
          <Button variant="default" size="sm">
            {t("nav.signin")}
          </Button>
        </div>

        <Button
          variant="ghost"
          size="icon"
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={t("nav.menu")}
          aria-expanded={open}
          className="md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {open && (
        <div className="border-t border-border bg-background px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" onClick={() => setOpen(false)}>
            {nav}
          </nav>
          <div className="mt-3 flex items-center justify-between">
            <LocaleSwitch />
            <Button size="sm">
              {t("nav.signin")}
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
