import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ImagePlus,
  Loader2,
  MapPin,
  Navigation,
  PlayCircle,
  Users,
} from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { maintenanceErrorKey } from "@/components/conciergerie/maintenance/maintenance-errors";
import {
  REPAIR_MEDIA_ACCEPT,
  isVideoMedia,
  pickRepairMedia,
} from "@/components/conciergerie/maintenance/repair-media";
import { TicketPhotoImage, UrgencyPill } from "@/components/conciergerie/maintenance/ticket-parts";
import { EmptyState } from "@/components/empty-state";
import { PanelErrorState } from "@/components/panel-states";
import { TenantPage, TenantPageSkeleton } from "@/components/tenant/tenant-page";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { fullAddress, mapsUrl, StatusPill } from "@/components/worker/worker-parts";
import {
  useWorkerNote,
  useWorkerPhotos,
  useWorkerStatusChange,
  useWorkerTicket,
} from "@/hooks/use-worker-portal";
import { formatDate, formatRelativeTime } from "@/lib/currency";
import type { TicketEvent, WorkerTicketDetail } from "@/types/ops";

export const Route = createFileRoute("/worker/tickets/$ticketId")({
  component: WorkerTicketPage,
});

const MAX_PHOTOS = 6;

function WorkerTicketPage() {
  const { t } = useTranslation("worker");
  const { ticketId } = Route.useParams();
  const query = useWorkerTicket(ticketId);

  if (query.isError) return <PanelErrorState onRetry={() => void query.refetch()} />;
  if (query.isPending) return <TenantPageSkeleton />;
  if (query.data === null) {
    return (
      <TenantPage eyebrow={t("detail.eyebrow")} title={t("detail.notFoundTitle")}>
        <EmptyState
          illustration="tools"
          title={t("detail.notFoundTitle")}
          description={t("detail.notFoundBody")}
          className="min-h-72"
        />
        <BackLink />
      </TenantPage>
    );
  }
  return <TicketView ticket={query.data} />;
}

function BackLink() {
  const { t } = useTranslation("worker");
  return (
    <Link
      to="/worker"
      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary"
    >
      <ArrowLeft className="size-4 rtl-flip" aria-hidden="true" />
      {t("detail.back")}
    </Link>
  );
}

function TicketView({ ticket }: { ticket: WorkerTicketDetail }) {
  const { t } = useTranslation("worker");
  const address = fullAddress(ticket);
  return (
    <TenantPage eyebrow={`${ticket.propertyName} · ${ticket.unitName}`} title={ticket.title}>
      <div className="-mt-4 flex flex-wrap items-center gap-2">
        <UrgencyPill urgency={ticket.urgency} />
        <StatusPill status={ticket.status} />
        <span className="text-xs text-muted-foreground">
          {t("card.reportedAgo", { time: formatRelativeTime(ticket.reportedAt) })}
        </span>
      </div>

      <StatusActions ticket={ticket} />

      <section className="space-y-4 rounded-2xl border border-border/80 bg-[#141414] p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <p className="flex items-start gap-2 text-sm text-foreground">
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              <span className="block">
                {ticket.propertyName} · {ticket.unitName}
              </span>
              <span className="block text-muted-foreground">{address}</span>
            </span>
          </p>
          {address && (
            <a
              href={mapsUrl(address)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 shrink-0 items-center gap-2 self-start rounded-full border border-border px-4 text-xs text-foreground hover:border-primary/60"
            >
              <Navigation className="size-3.5" aria-hidden="true" />
              {t("detail.directions")}
            </a>
          )}
        </div>
        <div className="space-y-1.5 border-t border-border/60 pt-4">
          <h2 className="text-label-caps text-muted-foreground">{t("detail.problem")}</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
            {ticket.description}
          </p>
        </div>
        {ticket.coWorkers.length > 0 && (
          <p className="flex items-center gap-2 border-t border-border/60 pt-4 text-xs text-muted-foreground">
            <Users className="size-4 shrink-0" aria-hidden="true" />
            {t("detail.coWorkers", { names: ticket.coWorkers.join(", ") })}
          </p>
        )}
      </section>

      <Photos ticket={ticket} />
      <NoteForm ticket={ticket} />
      <Activity events={ticket.activity} />
      <BackLink />
    </TenantPage>
  );
}

/** "Start work" and "Mark as done", with an optional closing note. */
function StatusActions({ ticket }: { ticket: WorkerTicketDetail }) {
  const { t } = useTranslation(["worker", "common"]);
  const change = useWorkerStatusChange(ticket.id);
  const [resolving, setResolving] = React.useState(false);
  const [note, setNote] = React.useState("");

  if (ticket.status === "resolved") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-200">
        <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
        {ticket.resolvedAt
          ? t("detail.resolvedOn", { date: formatDate(ticket.resolvedAt) })
          : t("status.resolved")}
      </div>
    );
  }

  function run(status: "in_progress" | "resolved") {
    const trimmed = note.trim();
    change.mutate(
      { status, ...(status === "resolved" && trimmed ? { note: trimmed } : {}) },
      {
        onSuccess: () => {
          toast.success(t(status === "resolved" ? "detail.resolvedToast" : "detail.startedToast"));
          setResolving(false);
          setNote("");
        },
        onError: (error) => toast.error(t(maintenanceErrorKey(error))),
      },
    );
  }

  if (resolving) {
    return (
      <section className="space-y-3 rounded-2xl border border-primary/40 bg-[#141414] p-5">
        <label htmlFor="resolve-note" className="text-label-caps text-primary">
          {t("detail.resolveNoteLabel")}
        </label>
        <Textarea
          id="resolve-note"
          value={note}
          maxLength={2000}
          onChange={(event) => setNote(event.target.value)}
          placeholder={t("detail.resolveNotePlaceholder")}
          className="min-h-24"
        />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={() => setResolving(false)} disabled={change.isPending}>
            {t("common:actions.cancel")}
          </Button>
          <Button onClick={() => run("resolved")} disabled={change.isPending}>
            {change.isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="size-4" aria-hidden="true" />
            )}
            {t("detail.confirmResolve")}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {ticket.status !== "in_progress" && (
        <Button
          variant="outline"
          size="lg"
          onClick={() => run("in_progress")}
          disabled={change.isPending}
          className="h-12"
        >
          {change.isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <PlayCircle className="size-4" aria-hidden="true" />
          )}
          {t("detail.start")}
        </Button>
      )}
      <Button
        size="lg"
        onClick={() => setResolving(true)}
        disabled={change.isPending}
        className={ticket.status === "in_progress" ? "h-12 sm:col-span-2" : "h-12"}
      >
        <CheckCircle2 className="size-4" aria-hidden="true" />
        {t("detail.resolve")}
      </Button>
    </div>
  );
}

/** The repair's photos: open full size or download, and add new ones from the phone. */
function Photos({ ticket }: { ticket: WorkerTicketDetail }) {
  const { t } = useTranslation("worker");
  const upload = useWorkerPhotos(ticket.id);
  const inputRef = React.useRef<HTMLInputElement>(null);

  function pick(list: FileList | null) {
    const picked = pickRepairMedia(list ?? []);
    const files = picked.files.slice(0, MAX_PHOTOS);
    if (inputRef.current) inputRef.current.value = "";
    if (picked.tooLarge > 0) toast.error(t("detail.videoTooLarge"));
    if (files.length === 0) return;
    upload.mutate(files, {
      onSuccess: ({ failed }) => {
        if (failed > 0) toast.warning(t("detail.photosFailed", { count: failed }));
        toast.success(t("detail.photosAdded", { count: files.length - failed }));
      },
      onError: (error) => toast.error(t(maintenanceErrorKey(error))),
    });
  }

  return (
    <section aria-labelledby="ticket-photos" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="ticket-photos" className="text-label-caps text-primary">
          {t("detail.photos", { count: ticket.photos.length })}
        </h2>
        <input
          ref={inputRef}
          type="file"
          accept={REPAIR_MEDIA_ACCEPT}
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => pick(event.target.files)}
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={upload.isPending}
        >
          {upload.isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <ImagePlus className="size-4" aria-hidden="true" />
          )}
          {upload.isPending ? t("detail.uploading") : t("detail.addPhotos")}
        </Button>
      </div>
      {ticket.photos.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border/80 p-6 text-center text-xs text-muted-foreground">
          {t("detail.noPhotos")}
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ticket.photos.map((photo, index) => {
            const alt = t("detail.photoAlt", { index: index + 1, title: ticket.title });
            return (
              <li
                key={photo.fileId}
                className="group relative overflow-hidden rounded-xl border border-border/80 bg-[#111111]"
              >
                {photo.url && isVideoMedia(photo) ? (
                  <TicketPhotoImage
                    photo={photo}
                    alt={alt}
                    className="aspect-square w-full"
                    controls
                  />
                ) : photo.url ? (
                  <a href={photo.url} target="_blank" rel="noopener noreferrer" aria-label={alt}>
                    <TicketPhotoImage photo={photo} alt={alt} className="aspect-square w-full" />
                  </a>
                ) : (
                  <TicketPhotoImage photo={photo} alt={alt} className="aspect-square w-full" />
                )}
                {(photo.downloadUrl ?? photo.url) && (
                  <a
                    href={photo.downloadUrl ?? photo.url ?? undefined}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("detail.download", { index: index + 1 })}
                    className="absolute bottom-2 end-2 grid size-9 place-items-center rounded-full border border-border/80 bg-[#0B0B0B]/85 text-foreground hover:text-primary"
                  >
                    <Download className="size-4" aria-hidden="true" />
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function NoteForm({ ticket }: { ticket: WorkerTicketDetail }) {
  const { t } = useTranslation("worker");
  const add = useWorkerNote(ticket.id);
  const [note, setNote] = React.useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) return;
    add.mutate(trimmed, {
      onSuccess: () => {
        setNote("");
        toast.success(t("detail.noteAdded"));
      },
      onError: (error) => toast.error(t(maintenanceErrorKey(error))),
    });
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <label htmlFor="worker-note" className="text-label-caps text-primary">
        {t("detail.addNote")}
      </label>
      <Textarea
        id="worker-note"
        value={note}
        maxLength={2000}
        onChange={(event) => setNote(event.target.value)}
        placeholder={t("detail.notePlaceholder")}
        className="min-h-20"
      />
      <div className="flex justify-end">
        <Button type="submit" variant="outline" size="sm" disabled={add.isPending || !note.trim()}>
          {add.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {t("detail.sendNote")}
        </Button>
      </div>
    </form>
  );
}

/** "assigned -> in_progress" as "Assigned → In progress" in the reader's language. */
function statusChangeText(note: string, t: (key: string) => string) {
  const [from, to] = note.split(" -> ");
  const label = (status: string | undefined) =>
    status && /^[a-z_]+$/.test(status) ? t(`status.${status}`) : (status ?? "");
  return to === undefined ? note : `${label(from)} → ${label(to)}`;
}

function Activity({ events }: { events: TicketEvent[] }) {
  const { t } = useTranslation("worker");
  if (events.length === 0) return null;
  return (
    <section aria-labelledby="ticket-activity" className="space-y-3">
      <h2 id="ticket-activity" className="text-label-caps text-primary">
        {t("detail.activity")}
      </h2>
      <ol className="space-y-3 border-s border-border/80 ps-4">
        {[...events].reverse().map((event, index) => (
          <li key={`${event.at}-${index}`} className="space-y-0.5">
            <p className="text-xs text-foreground">
              {t(`event.${event.type}`, { defaultValue: event.type })}
              {event.byName && <span className="text-muted-foreground"> · {event.byName}</span>}
            </p>
            {event.note && (
              <p className="whitespace-pre-line text-sm text-muted-foreground">
                {event.type === "status_changed" ? statusChangeText(event.note, t) : event.note}
              </p>
            )}
            <p className="text-[0.65rem] text-muted-foreground/80">
              {formatRelativeTime(event.at)}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
