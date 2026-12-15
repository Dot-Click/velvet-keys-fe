import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/components/auth-provider";
import { EmptyState } from "@/components/empty-state";
import { PanelErrorState } from "@/components/panel-states";
import { TenantPage, TenantPageSkeleton } from "@/components/tenant/tenant-page";
import { Skeleton } from "@/components/ui/skeleton";
import { whatsappUrl, WorkerTicketCard } from "@/components/worker/worker-parts";
import { useWorkerHome, useWorkerTickets } from "@/hooks/use-worker-portal";
import { casablancaClock } from "@/lib/clock";
import type { WorkerHome } from "@/types/ops";

export const Route = createFileRoute("/worker/")({
  component: WorkerHomePage,
});

function partOfDay(): "morning" | "afternoon" | "evening" {
  const hour = Number(casablancaClock().slice(0, 2));
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "evening";
}

function WorkerHomePage() {
  const { t } = useTranslation("worker");
  const { session } = useAuth();
  const home = useWorkerHome();
  const firstName = session?.profile.displayName.split(" ")[0] ?? "";

  if (home.isError) return <PanelErrorState onRetry={() => void home.refetch()} />;
  if (home.isPending) return <TenantPageSkeleton />;

  return (
    <TenantPage
      eyebrow={home.data.accountName}
      title={t(`home.greeting.${partOfDay()}`, { name: firstName })}
      subtitle={t("home.subtitle")}
    >
      <Counters home={home.data} />
      <OpenRepairs />
      <ManagerContact home={home.data} />
    </TenantPage>
  );
}

function Counters({ home }: { home: WorkerHome }) {
  const { t } = useTranslation("worker");
  const items = [
    { label: t("home.open"), value: home.openCount },
    { label: t("home.inProgress"), value: home.inProgressCount },
    { label: t("home.resolved30"), value: home.resolvedLast30Days },
  ];
  return (
    <dl className="grid grid-cols-3 gap-3 sm:gap-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-2xl border border-border/80 bg-[#141414] px-3 py-4 text-center sm:px-5"
        >
          <dd className="font-serif text-3xl tabular-nums text-[#F8F9FA]">{item.value}</dd>
          <dt className="mt-1 text-[0.65rem] uppercase tracking-[0.12em] text-muted-foreground">
            {item.label}
          </dt>
        </div>
      ))}
    </dl>
  );
}

function OpenRepairs() {
  const { t } = useTranslation("worker");
  const tickets = useWorkerTickets("open");
  return (
    <section aria-labelledby="open-repairs" className="space-y-4">
      <h2 id="open-repairs" className="text-label-caps text-primary">
        {t("home.toDo")}
      </h2>
      {tickets.isError ? (
        <PanelErrorState onRetry={() => void tickets.refetch()} />
      ) : tickets.isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
      ) : tickets.data.items.length === 0 ? (
        <EmptyState
          illustration="tools"
          title={t("home.emptyTitle")}
          description={t("home.emptyBody")}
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
    </section>
  );
}

function ManagerContact({ home }: { home: WorkerHome }) {
  const { t } = useTranslation("worker");
  const whatsapp = whatsappUrl(home.managerPhone);
  return (
    <section
      aria-labelledby="manager-contact"
      className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-[#141414] p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="space-y-1">
        <h2 id="manager-contact" className="text-label-caps text-muted-foreground">
          {t("home.manager")}
        </h2>
        <p className="text-sm text-foreground">
          {home.managerName} · {home.accountName}
        </p>
      </div>
      {home.managerPhone && (
        <div className="flex gap-2">
          <a
            href={`tel:${home.managerPhone.replace(/\s/g, "")}`}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-xs text-foreground hover:border-primary/60"
          >
            <Phone className="size-4" aria-hidden="true" />
            {t("home.call")}
          </a>
          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-xs text-foreground hover:border-primary/60"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              {t("home.whatsapp")}
            </a>
          )}
        </div>
      )}
    </section>
  );
}
