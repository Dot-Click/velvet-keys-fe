import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { InitialsAvatar } from "@/components/initials-avatar";
import { cn } from "@/lib/utils";
import type { Worker } from "@/types/ops";
import { WorkerAccessBadge } from "./workers-drawer";

/**
 * Pick any number of workers for a repair. Workers with app access get an email for the repair
 * as soon as it is saved, so the badge shows who will be told.
 */
export function WorkerMultiPicker({
  workers,
  value,
  onChange,
  disabled = false,
  className,
}: {
  workers: Worker[];
  value: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
  className?: string;
}) {
  const { t } = useTranslation("conciergerie");
  const toggle = (id: string) =>
    onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  const notified = workers.filter(
    (worker) => value.includes(worker.id) && worker.access === "active",
  );

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="max-h-56 space-y-1.5 overflow-y-auto pe-1">
        {workers.map((worker) => {
          const checked = value.includes(worker.id);
          return (
            <button
              key={worker.id}
              type="button"
              role="checkbox"
              aria-checked={checked}
              disabled={disabled}
              onClick={() => toggle(worker.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border p-2 text-start transition-colors disabled:opacity-60",
                checked
                  ? "border-primary/60 bg-primary/10"
                  : "border-border/60 bg-[#121212] hover:border-primary/30",
              )}
            >
              <InitialsAvatar name={worker.name} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-foreground">{worker.name}</span>
                <span className="block truncate text-[0.7rem] text-muted-foreground">
                  {worker.role}
                </span>
              </span>
              {worker.access !== "none" && <WorkerAccessBadge access={worker.access} />}
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-md border",
                  checked ? "border-primary bg-primary text-primary-foreground" : "border-border",
                )}
              >
                {checked && <Check className="size-3.5" />}
              </span>
            </button>
          );
        })}
        {workers.length === 0 && (
          <p className="rounded-xl border border-dashed border-border/60 px-3 py-2 text-xs text-muted-foreground">
            {t("maintenance.workers.empty")}
          </p>
        )}
      </div>
      <p className="text-[0.7rem] text-muted-foreground" aria-live="polite">
        {value.length === 0
          ? t("maintenance.assignLater")
          : notified.length > 0
            ? t("maintenance.willNotify", {
                names: notified.map((worker) => worker.name).join(", "),
              })
            : t("maintenance.selectedCount", { count: value.length })}
      </p>
    </div>
  );
}
