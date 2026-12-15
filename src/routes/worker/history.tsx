import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { EmptyState } from "@/components/empty-state";
import { PanelErrorState } from "@/components/panel-states";
import { TenantPage, TenantPageSkeleton } from "@/components/tenant/tenant-page";
import { WorkerTicketCard } from "@/components/worker/worker-parts";
import { useWorkerTickets } from "@/hooks/use-worker-portal";

export const Route = createFileRoute("/worker/history")({
  component: WorkerHistoryPage,
});

/** Repairs the worker was on that are now resolved, latest first. */
function WorkerHistoryPage() {
  const { t } = useTranslation("worker");
  const tickets = useWorkerTickets("resolved");

  if (tickets.isError) return <PanelErrorState onRetry={() => void tickets.refetch()} />;
  if (tickets.isPending) return <TenantPageSkeleton />;

  return (
    <TenantPage
      eyebrow={t("history.eyebrow")}
      title={t("history.title")}
      subtitle={t("history.subtitle")}
    >
      {tickets.data.items.length === 0 ? (
        <EmptyState
          illustration="ledger"
          title={t("history.emptyTitle")}
          description={t("history.emptyBody")}
          className="min-h-72"
        />
      ) : (
        <ul className="space-y-3">
          {tickets.data.items.map((ticket) => (
            <li key={ticket.id}>
              <WorkerTicketCard ticket={ticket} />
            </li>
          ))}
        </ul>
      )}
    </TenantPage>
  );
}
