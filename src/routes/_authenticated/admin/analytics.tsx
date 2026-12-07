import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ShieldAlert } from "lucide-react";
import { getAccount } from "@/lib/account.functions";
import { AnalyticsDashboard } from "@/components/analytics/analytics-dashboard";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/_authenticated/admin/analytics")({
  staticData: { sitemap: false },
  head: () =>
    pageHead(
      "Global Visitor Intelligence",
      "Analítica privada y agregada de visitantes de NAAT.",
      true,
    ),
  component: AdminAnalytics,
});
function AdminAnalytics() {
  const read = useServerFn(getAccount);
  const account = useQuery({ queryKey: ["admin-access"], queryFn: () => read(), retry: false });
  if (account.isPending)
    return (
      <p className="naat-doc" role="status">
        Comprobando el acceso de administrador…
      </p>
    );
  if (account.isError || !account.data?.isAdmin)
    return (
      <div className="naat-doc">
        <ShieldAlert className="h-8 w-8 text-destructive" />
        <h1 className="mt-6 font-display text-4xl">Hace falta acceso de administrador.</h1>
        <p className="mt-4 text-muted-foreground">Esta cuenta no puede ver la analítica privada.</p>
      </div>
    );
  return <AnalyticsDashboard />;
}
