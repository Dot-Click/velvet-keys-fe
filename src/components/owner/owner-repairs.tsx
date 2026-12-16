import { Camera, ChevronRight } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { TicketDrawer } from "@/components/conciergerie/maintenance/ticket-drawer";
import { UrgencyPill } from "@/components/conciergerie/maintenance/ticket-parts";
import { useMaintenanceSummary } from "@/hooks/use-portfolio-data";
import { ACCOUNT_CURRENCY } from "@/lib/account-currency";
import { formatDate } from "@/lib/currency";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import type { Ticket } from "@/types/ops";

type Tab = "open" | "history";

/**
 * A property's repairs for its owner: the lifetime record (counts and spend), open repairs
 * and the resolved history. Opening a repair shows its photos, videos and progress, read-only.
 */
export function OwnerRepairs({
  propertyId,
  tickets,
  loading,
}: {
  propertyId: string;
  /** Every repair of the property, open and resolved. */
  tickets: Ticket[];
  loading: boolean;
}) {
  const { t } = useTranslation(["owner", "common", "conciergerie"]);
  const summary = useMaintenanceSummary(propertyId);
  const [tab, setTab] = React.useState<Tab>("open");
  const [selected, setSelected] = React.useState<Ticket | null>(null);

  const open = tickets
    .filter((ticket) => ticket.status !== "resolved")
    .sort((a, b) => b.reportedAt.localeCompare(a.reportedAt));
  const history = tickets
    .filter((ticket) => ticket.status === "resolved")
    .sort((a, b) => (b.resolvedAt ?? b.reportedAt).localeCompare(a.resolvedAt ?? a.reportedAt));
  const shown = tab === "open" ? open : history;
  const record = summary.data;

  const stats: { label: string; value: string; accent?: boolean }[] = [
    { label: t("owner:properties.repairs.total"), value: String(record?.totalCount ?? "—") },
    { label: t("owner:properties.repairs.open"), value: String(record?.openCount ?? "—") },
    { label: t("owner:properties.repairs.resolved"), value: String(record?.resolvedCount ?? "—") },
    { label: t("owner:properties.repairs.thisYear"), value: String(record?.yearCount ?? "—") },
    {
      label: t("owner:properties.repairs.totalCost"),
      value: record ? formatMoney(record.totalRepairSpendMinor, ACCOUNT_CURRENCY) : "—",
      accent: true,
    },
  ];

  return (
    <div className="rounded-xl border border-destructive/25 bg-[#141414] p-6 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-border/80 pb-3">
        <h3 className="font-display text-lg uppercase tracking-wider text-foreground">
          {t("owner:properties.repairs.title")}
        </h3>
        <span className="text-xs text-destructive-foreground font-mono">
          {t("owner:properties.pendingTickets", { count: open.length })}
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-2" aria-busy={summary.isPending}>
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={cn(
              "rounded-lg border border-border/60 bg-[#161616] px-3 py-2.5",
              stat.accent && "col-span-2",
            )}
          >
            <dt className="text-[0.62rem] uppercase tracking-wider text-muted-foreground">
              {stat.label}
            </dt>
            <dd
              dir="ltr"
              className={cn(
                "figure-serif mt-0.5 text-xl tabular-nums rtl:text-right",
                stat.accent ? "text-primary" : "text-foreground",
              )}
            >
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      <div
        role="tablist"
        aria-label={t("owner:properties.repairs.title")}
        className="grid grid-cols-2 gap-1 rounded-lg border border-border/60 bg-[#111111] p-1"
      >
        {(["open", "history"] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs transition-colors",
              tab === value
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t(`owner:properties.repairs.tab.${value}`, {
              count: value === "open" ? open.length : history.length,
            })}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading && <div className="gold-skeleton h-14 w-full" />}
        {!loading && shown.length === 0 && (
          <p className="rounded-lg border border-dashed border-border/70 p-4 text-center text-xs text-muted-foreground">
            {tab === "open"
              ? t("owner:properties.noOpenRepairs")
              : t("owner:properties.repairs.noHistory")}
          </p>
        )}
        {shown.map((ticket) => {
          const cost = ticket.actualCostMinor ?? ticket.estCostMinor;
          const date =
            ticket.status === "resolved" && ticket.resolvedAt
              ? t("owner:properties.repairs.resolvedOn", { date: formatDate(ticket.resolvedAt) })
              : t("owner:properties.repairs.reportedOn", { date: formatDate(ticket.reportedAt) });
          return (
            <button
              key={ticket.id}
              type="button"
              onClick={() => setSelected(ticket)}
              className="w-full rounded-lg border border-border/60 bg-[#161616] p-3.5 space-y-1.5 text-start transition-colors hover:border-primary/50 focus-visible:border-primary"
            >
              <span className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-foreground">
                  {ticket.title}
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                  <UrgencyPill urgency={ticket.urgency} />
                  <ChevronRight
                    className="size-4 text-muted-foreground rtl-flip"
                    aria-hidden="true"
                  />
                </span>
              </span>
              <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground font-mono">
                <span className="truncate">
                  {ticket.unitName}
                  {ticket.workerName
                    ? ` · ${t("owner:properties.assignedTo", { name: ticket.workerName })}`
                    : ""}
                </span>
                <span className="shrink-0 text-destructive-foreground">
                  {cost === null ? "—" : formatMoney(cost, ticket.currency)}
                </span>
              </span>
              <span className="flex items-center justify-between gap-2 text-[0.7rem] text-muted-foreground">
                <span>
                  {ticket.status === "resolved"
                    ? date
                    : `${t(`conciergerie:maintenance.status.${ticket.status}`)} · ${date}`}
                </span>
                {ticket.photoCount > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Camera className="size-3.5" aria-hidden="true" />
                    {t("owner:properties.repairs.media", { count: ticket.photoCount })}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <TicketDrawer
        ticket={selected}
        canWrite={false}
        ownerView
        onClose={() => setSelected(null)}
        onMove={() => undefined}
      />
    </div>
  );
}
