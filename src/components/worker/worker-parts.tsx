import { Link } from "@tanstack/react-router";
import { Camera, ChevronRight, MapPin, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { UrgencyPill } from "@/components/conciergerie/maintenance/ticket-parts";
import { formatRelativeTime } from "@/lib/currency";
import { cn } from "@/lib/utils";
import type { TicketStatus, WorkerTicket } from "@/types/ops";

const STATUS_STYLE: Record<TicketStatus, string> = {
  reported: "border-border bg-[#181818] text-muted-foreground",
  assigned: "border-primary/40 bg-primary/10 text-primary",
  in_progress: "border-[#A2E8DD]/40 bg-[#A2E8DD]/10 text-[#A2E8DD]",
  resolved: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
};

export function StatusPill({ status }: { status: TicketStatus }) {
  const { t } = useTranslation("worker");
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2 py-px text-[0.65rem]",
        STATUS_STYLE[status],
      )}
    >
      {t(`status.${status}`)}
    </span>
  );
}

/** The property's full address on one line. */
export function fullAddress(ticket: Pick<WorkerTicket, "propertyAddress" | "propertyCity">) {
  return [ticket.propertyAddress, ticket.propertyCity].filter(Boolean).join(", ");
}

/** A Google Maps search for the address, which every phone opens in its maps app. */
export function mapsUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

/** WhatsApp click-to-chat for a phone number; null when the number has no digits. */
export function whatsappUrl(phone: string | null | undefined, message?: string) {
  const digits = (phone ?? "").replace(/[^0-9]/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

/** One assigned repair in a list: title, urgency, status, where, and since when. */
export function WorkerTicketCard({ ticket }: { ticket: WorkerTicket }) {
  const { t } = useTranslation("worker");
  const critical = ticket.urgency === "critical" && ticket.status !== "resolved";
  const age =
    ticket.status === "resolved" && ticket.resolvedAt
      ? t("card.resolvedAgo", { time: formatRelativeTime(ticket.resolvedAt) })
      : t("card.reportedAgo", { time: formatRelativeTime(ticket.reportedAt) });
  return (
    <Link
      to="/worker/tickets/$ticketId"
      params={{ ticketId: ticket.id }}
      className={cn(
        "group flex items-center gap-4 rounded-2xl border bg-[#141414] p-4 transition-colors hover:border-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:p-5",
        critical ? "border-[#FF85A1]/35 border-s-[3px] border-s-[#FF85A1]" : "border-border/80",
      )}
    >
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <UrgencyPill urgency={ticket.urgency} />
          <StatusPill status={ticket.status} />
        </div>
        <p className="line-clamp-2 text-base font-medium leading-snug text-foreground">
          {ticket.title}
        </p>
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary/80" aria-hidden="true" />
          <span className="min-w-0">
            <span className="text-foreground/90">
              {ticket.propertyName} · {ticket.unitName}
            </span>
            <span className="block truncate">{fullAddress(ticket)}</span>
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.7rem] text-muted-foreground">
          <span>{age}</span>
          {ticket.photoCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Camera className="size-3.5" aria-hidden="true" />
              {t("card.photos", { count: ticket.photoCount })}
            </span>
          )}
          {ticket.coWorkers.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <Users className="size-3.5" aria-hidden="true" />
              {t("card.with", { names: ticket.coWorkers.join(", ") })}
            </span>
          )}
        </div>
      </div>
      <ChevronRight
        className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary rtl-flip"
        aria-hidden="true"
      />
    </Link>
  );
}
