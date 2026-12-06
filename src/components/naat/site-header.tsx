import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X, ShieldCheck, UserRound, MessageSquare } from "lucide-react";
import { useState } from "react";
import { NaatLogo } from "./logo";
import { LocaleSwitch } from "./locale-switch";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useAccount } from "./account-provider";

const linkClass =
  "nav-link relative py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

export function SiteHeader() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const account = useAccount();
  const accountLink = (
    <Button variant="outline" size="sm" asChild className="max-w-48">
      <Link to={account.user ? "/account" : "/auth"}>
        <UserRound className="h-4 w-4 shrink-0" />
        <span className="truncate">
          {account.user
            ? account.displayName || (t("nav.signin") === "Sign in" ? "Account" : "Mi cuenta")
            : t("nav.signin")}
        </span>
        <ArrowUpRight className="h-3 w-3 shrink-0" />
      </Link>
    </Button>
  );

  const nav = (
    <>
      <Link
        to="/"
        className={linkClass}
        activeProps={{ className: cn(linkClass, "text-foreground") }}
      >
        {t("nav.search")}
      </Link>
      <Link
        to="/como-funciona"
        className={linkClass}
        activeProps={{ className: cn(linkClass, "text-foreground") }}
      >
        {t("nav.how")}
      </Link>
      <Link
        to="/sobre"
        className={linkClass}
        activeProps={{ className: cn(linkClass, "text-foreground") }}
      >
        {t("nav.about")}
      </Link>
      {account.user && (
        <Link to="/conversaciones" className={linkClass}>
          <span className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            {t("nav.signin") === "Sign in" ? "Conversations" : "Conversaciones"}
          </span>
        </Link>
      )}
    </>
  );

  return (
    <header className="site-header sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6">
        <Link to="/" aria-label="Naat.si">
          <NaatLogo size="md" />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-8 md:flex">
          {nav}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <LocaleSwitch />
          {account.isAdmin && (
            <Button variant="ghost" size="icon" asChild title="Analytics">
              <Link to="/admin/analytics" aria-label="Analytics">
                <ShieldCheck className="h-4 w-4" />
              </Link>
            </Button>
          )}
          {accountLink}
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
          <nav aria-label="Mobile" className="flex flex-col gap-3" onClick={() => setOpen(false)}>
            {nav}
          </nav>
          <div className="mt-6 flex items-center justify-between" onClick={() => setOpen(false)}>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <LocaleSwitch />
            </div>
            {accountLink}
          </div>
        </div>
      )}
    </header>
  );
}
