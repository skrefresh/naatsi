import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ConversationSidebar } from "@/components/naat/conversation-sidebar";
import { Button } from "@/components/ui/button";
import { createConversation } from "@/lib/conversations.functions";
import { conversationErrorMessage } from "@/lib/conversation-errors";
import { pageHead } from "@/lib/page-head";
import { useI18n } from "@/lib/i18n";
import { Plus } from "lucide-react";
export const Route = createFileRoute("/_authenticated/conversaciones")({
  staticData: { sitemap: false },
  head: () =>
    pageHead(
      "Tus conversaciones",
      "Conversaciones privadas y respuestas con fuentes guardadas en tu cuenta NAAT.",
      true,
    ),
  component: Conversations,
});
function Conversations() {
  const create = useServerFn(createConversation);
  const navigate = useNavigate();
  const { locale } = useI18n();
  const es = locale === "es";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function start() {
    setBusy(true);
    setError("");
    try {
      const thread = await create();
      await navigate({ to: "/conversaciones/$id", params: { id: thread.id }, search: { q: "" } });
    } catch (error) {
      setError(conversationErrorMessage(error, es));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="workspace-grid conversations-index">
      <ConversationSidebar />
      <div className="workspace-main">
        <div className="workspace-welcome text-center">
          <h1 className="workspace-title font-display">{es ? "Historial" : "History"}</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            {es
              ? "Busca una conversación en el panel, o empieza otra."
              : "Search a conversation in the panel, or start another."}
          </p>
          <Button onClick={start} disabled={busy} className="mt-8">
            <Plus />
            {es ? "Nueva conversación" : "New conversation"}
          </Button>
          {error && (
            <p role="alert" className="mt-4 text-destructive">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
