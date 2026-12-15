import { Copy, Link2Off, Mail, MessageCircle, Pencil, Plus, Send } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { ReadOnlyGuard } from "@/components/account/read-only-guard";
import { DrawerField, drawerInputClassName } from "@/components/conciergerie/drawer-field";
import { writeClipboard } from "@/components/copy-field";
import { DetailDrawer } from "@/components/detail-drawer";
import { InitialsAvatar } from "@/components/initials-avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { whatsappUrl } from "@/components/worker/worker-parts";
import { usePanelMutation } from "@/hooks/use-portfolio-data";
import { cn } from "@/lib/utils";
import { workersService } from "@/services/ops-service";
import type { Worker, WorkerAccess } from "@/types/ops";
import { maintenanceErrorKey } from "./maintenance-errors";
import { useAllWorkers } from "./use-all-workers";

type Language = "en" | "fr" | "ar";

function useInviteLanguage(): Language {
  const { i18n } = useTranslation();
  const lang = i18n.language.slice(0, 2);
  return lang === "fr" || lang === "ar" ? lang : "en";
}

/** Everyone who can be assigned to a repair: list, add and edit (writes need operations). */
export function WorkersDrawer({
  open,
  canWrite,
  onClose,
}: {
  open: boolean;
  canWrite: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation(["conciergerie", "common"]);
  return (
    <DetailDrawer
      open={open}
      onClose={onClose}
      title={t("maintenance.workers.title")}
      subtitle={t("maintenance.workers.subtitle")}
      width="max-w-[520px]"
    >
      <WorkersBody canWrite={canWrite} />
    </DetailDrawer>
  );
}

type Editing = { kind: "new" } | { kind: "edit"; worker: Worker } | null;

function WorkersBody({ canWrite }: { canWrite: boolean }) {
  const { t } = useTranslation(["conciergerie", "common"]);
  const workers = useAllWorkers();
  const [editing, setEditing] = React.useState<Editing>(null);

  if (workers.isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-6 py-10 text-center"
      >
        <p className="text-sm text-muted-foreground">{t("common:states.errorBody")}</p>
        <Button variant="outline" size="sm" onClick={() => void workers.refetch()}>
          {t("common:states.retry")}
        </Button>
      </div>
    );
  }
  if (workers.isPending) {
    return (
      <div className="space-y-2" aria-busy="true">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-14 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="rounded-xl border border-border/60 bg-[#121212] p-3 text-xs leading-relaxed text-muted-foreground">
        {t("maintenance.workers.accessHint")}
      </p>
      {canWrite && !editing && (
        <ReadOnlyGuard>
          <Button size="sm" onClick={() => setEditing({ kind: "new" })} className="h-9">
            <Plus className="size-4" aria-hidden="true" />
            {t("maintenance.workers.add")}
          </Button>
        </ReadOnlyGuard>
      )}
      {editing && (
        <WorkerForm
          key={editing.kind === "edit" ? editing.worker.id : "new"}
          worker={editing.kind === "edit" ? editing.worker : null}
          onDone={() => setEditing(null)}
        />
      )}
      {workers.data.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border/70 p-6 text-center text-sm text-muted-foreground">
          {t("maintenance.workers.empty")}
        </p>
      ) : (
        <ul className="space-y-2">
          {workers.data.map((worker) => (
            <WorkerRow
              key={worker.id}
              worker={worker}
              canWrite={canWrite}
              onEdit={() => setEditing({ kind: "edit", worker })}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

const ACCESS_STYLE: Record<WorkerAccess, string> = {
  none: "border-border bg-transparent text-muted-foreground",
  invited: "border-primary/40 bg-primary/10 text-primary",
  active: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
};

export function WorkerAccessBadge({ access }: { access: WorkerAccess }) {
  const { t } = useTranslation("conciergerie");
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2 py-px text-[0.6rem] uppercase tracking-wider",
        ACCESS_STYLE[access],
      )}
    >
      {t(`maintenance.workers.access.${access}`)}
    </span>
  );
}

function WorkerRow({
  worker,
  canWrite,
  onEdit,
}: {
  worker: Worker;
  canWrite: boolean;
  onEdit: () => void;
}) {
  const { t } = useTranslation(["conciergerie", "common"]);
  const language = useInviteLanguage();
  const [confirmRevoke, setConfirmRevoke] = React.useState(false);
  const invite = usePanelMutation(() => workersService.invite(worker.id, { language }));
  const revoke = usePanelMutation(() => workersService.revokeAccess(worker.id));
  const whatsapp = whatsappUrl(worker.phone);

  async function copyLink() {
    if (!worker.inviteUrl) return;
    try {
      await writeClipboard(worker.inviteUrl);
      toast.success(t("maintenance.workers.linkCopied"));
    } catch {
      toast.error(t("common:actions.copyFailed"));
    }
  }

  function sendInvite() {
    invite.mutate(undefined, {
      onSuccess: (updated) =>
        toast.success(t("maintenance.workers.inviteSent", { email: updated.email ?? "" })),
      onError: (error) => toast.error(t(maintenanceErrorKey(error))),
    });
  }

  function removeAccess() {
    revoke.mutate(undefined, {
      onSuccess: () => {
        setConfirmRevoke(false);
        toast.success(t("maintenance.workers.accessRemoved", { name: worker.name }));
      },
      onError: (error) => toast.error(t(maintenanceErrorKey(error))),
    });
  }

  return (
    <li className="space-y-2.5 rounded-xl border border-border/60 bg-[#121212] p-3">
      <div className="flex items-center gap-3">
        <InitialsAvatar name={worker.name} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-sm text-foreground">{worker.name}</span>
            <WorkerAccessBadge access={worker.access} />
          </span>
          <span className="block truncate text-[0.7rem] text-muted-foreground">
            {worker.role}
            {worker.phone ? (
              <>
                {" · "}
                <span dir="ltr">{worker.phone}</span>
              </>
            ) : null}
          </span>
          {worker.email && (
            <span className="block truncate text-[0.7rem] text-muted-foreground" dir="ltr">
              {worker.email}
            </span>
          )}
        </span>
        {whatsapp && (
          <Button variant="ghost" size="icon" asChild className="size-8">
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("maintenance.workers.whatsapp", { name: worker.name })}
            >
              <MessageCircle className="size-4" aria-hidden="true" />
            </a>
          </Button>
        )}
        {canWrite && (
          <ReadOnlyGuard>
            <Button
              variant="ghost"
              size="icon"
              onClick={onEdit}
              aria-label={t("maintenance.workers.edit", { name: worker.name })}
              className="size-8"
            >
              <Pencil className="size-4" aria-hidden="true" />
            </Button>
          </ReadOnlyGuard>
        )}
      </div>

      {canWrite && (
        <div className="flex flex-wrap gap-2 border-t border-border/50 pt-2.5">
          {worker.access !== "active" && (
            <ReadOnlyGuard>
              <Button
                variant="outline"
                size="sm"
                className="h-8 text-xs"
                disabled={invite.isPending || !worker.email}
                title={worker.email ? undefined : t("maintenance.workers.needsEmail")}
                onClick={sendInvite}
              >
                {worker.access === "invited" ? (
                  <Send className="size-3.5" aria-hidden="true" />
                ) : (
                  <Mail className="size-3.5" aria-hidden="true" />
                )}
                {worker.access === "invited"
                  ? t("maintenance.workers.resendInvite")
                  : t("maintenance.workers.inviteToApp")}
              </Button>
            </ReadOnlyGuard>
          )}
          {worker.access === "invited" && worker.inviteUrl && (
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs"
              onClick={() => void copyLink()}
            >
              <Copy className="size-3.5" aria-hidden="true" />
              {t("maintenance.workers.copyLink")}
            </Button>
          )}
          {worker.access !== "none" && (
            <ReadOnlyGuard>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs text-destructive-foreground hover:bg-destructive/15"
                onClick={() => setConfirmRevoke(true)}
              >
                <Link2Off className="size-3.5" aria-hidden="true" />
                {worker.access === "invited"
                  ? t("maintenance.workers.cancelInvite")
                  : t("maintenance.workers.removeAccess")}
              </Button>
            </ReadOnlyGuard>
          )}
          {worker.access === "none" && !worker.email && (
            <p className="self-center text-[0.7rem] text-muted-foreground">
              {t("maintenance.workers.needsEmail")}
            </p>
          )}
        </div>
      )}

      <AlertDialog open={confirmRevoke} onOpenChange={setConfirmRevoke}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("maintenance.workers.removeAccessTitle", { name: worker.name })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("maintenance.workers.removeAccessBody")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={revoke.isPending}>
              {t("maintenance.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={revoke.isPending}
              onClick={(event) => {
                event.preventDefault();
                removeAccess();
              }}
            >
              {worker.access === "invited"
                ? t("maintenance.workers.cancelInvite")
                : t("maintenance.workers.removeAccess")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface WorkerFormInput {
  name: string;
  role: string;
  phone: string | null;
  email: string | null;
  sendInvite: boolean;
}

function WorkerForm({ worker, onDone }: { worker: Worker | null; onDone: () => void }) {
  const { t } = useTranslation(["conciergerie", "common"]);
  const language = useInviteLanguage();
  const [name, setName] = React.useState(worker?.name ?? "");
  const [role, setRole] = React.useState(worker?.role ?? "");
  const [phone, setPhone] = React.useState(worker?.phone ?? "");
  const [email, setEmail] = React.useState(worker?.email ?? "");
  const [sendInvite, setSendInvite] = React.useState(!worker);
  const [nameError, setNameError] = React.useState(false);
  const [roleError, setRoleError] = React.useState(false);
  const [emailError, setEmailError] = React.useState<string | null>(null);
  // Once the worker signs in, their email is their login and can't be changed here.
  const emailLocked = worker?.access === "active";
  const canInvite = !worker || worker.access === "none";

  const save = usePanelMutation(async (input: WorkerFormInput) => {
    const details = {
      name: input.name,
      role: input.role,
      phone: input.phone,
      ...(emailLocked ? {} : { email: input.email }),
    };
    if (!worker) {
      return workersService.create({ ...details, sendInvite: input.sendInvite, language });
    }
    const updated = await workersService.update(worker.id, details);
    return input.sendInvite ? workersService.invite(worker.id, { language }) : updated;
  });

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedRole = role.trim();
    const trimmedEmail = email.trim();
    const invite = canInvite && sendInvite;
    setNameError(!trimmedName);
    setRoleError(!trimmedRole);
    const badEmail =
      trimmedEmail && !EMAIL_RE.test(trimmedEmail)
        ? t("maintenance.workers.emailInvalid")
        : invite && !trimmedEmail
          ? t("maintenance.workers.emailRequiredForInvite")
          : null;
    setEmailError(emailLocked ? null : badEmail);
    if (!trimmedName || !trimmedRole || (!emailLocked && badEmail)) return;
    save.mutate(
      {
        name: trimmedName,
        role: trimmedRole,
        phone: phone.trim() || null,
        email: trimmedEmail || null,
        sendInvite: invite,
      },
      {
        onSuccess: (saved) => {
          toast.success(t(worker ? "maintenance.workers.saved" : "maintenance.workers.created"));
          if (invite) {
            toast.success(t("maintenance.workers.inviteSent", { email: saved.email ?? "" }));
          }
          onDone();
        },
        onError: (error) => toast.error(t(maintenanceErrorKey(error))),
      },
    );
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="space-y-4 rounded-xl border border-primary/30 bg-[#141414] p-4"
    >
      <DrawerField
        id="worker-name"
        label={t("maintenance.workers.name")}
        {...(nameError ? { error: t("maintenance.workers.nameRequired") } : {})}
      >
        <Input
          id="worker-name"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setNameError(false);
          }}
          aria-invalid={nameError}
          className={drawerInputClassName}
        />
      </DrawerField>
      <DrawerField
        id="worker-role"
        label={t("maintenance.workers.role")}
        {...(roleError ? { error: t("maintenance.workers.roleRequired") } : {})}
      >
        <Input
          id="worker-role"
          value={role}
          onChange={(event) => {
            setRole(event.target.value);
            setRoleError(false);
          }}
          placeholder={t("maintenance.workers.rolePlaceholder")}
          aria-invalid={roleError}
          className={drawerInputClassName}
        />
      </DrawerField>
      <DrawerField id="worker-phone" label={t("maintenance.workers.phone")}>
        <Input
          id="worker-phone"
          type="tel"
          dir="ltr"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className={drawerInputClassName}
        />
      </DrawerField>
      <DrawerField
        id="worker-email"
        label={t("maintenance.workers.email")}
        {...(emailError ? { error: emailError } : {})}
      >
        <Input
          id="worker-email"
          type="email"
          dir="ltr"
          autoComplete="off"
          value={email}
          disabled={emailLocked}
          onChange={(event) => {
            setEmail(event.target.value);
            setEmailError(null);
          }}
          aria-invalid={Boolean(emailError)}
          className={drawerInputClassName}
        />
      </DrawerField>
      {emailLocked && (
        <p className="-mt-2 text-[0.7rem] text-muted-foreground">
          {t("maintenance.workers.emailLocked")}
        </p>
      )}
      {canInvite && (
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border/60 bg-[#121212] p-3">
          <Checkbox
            checked={sendInvite}
            onCheckedChange={(checked) => {
              setSendInvite(checked === true);
              setEmailError(null);
            }}
            className="mt-0.5"
          />
          <span className="space-y-0.5">
            <span className="block text-sm text-foreground">
              {t("maintenance.workers.sendInvite")}
            </span>
            <span className="block text-[0.7rem] leading-relaxed text-muted-foreground">
              {t("maintenance.workers.sendInviteHint")}
            </span>
          </span>
        </label>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onDone}>
          {t("maintenance.cancel")}
        </Button>
        <ReadOnlyGuard>
          <Button type="submit" size="sm" disabled={save.isPending}>
            {save.isPending ? t("forms.saving") : t("maintenance.workers.save")}
          </Button>
        </ReadOnlyGuard>
      </div>
    </form>
  );
}
