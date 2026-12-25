import { BrushCleaning, LogIn, LogOut, type LucideIcon } from "lucide-react";
import type { TodayItemKind } from "./today-items";

/** Icon, chip colours and micro-animation for each kind of task on the day. */
export const TASK_META: Record<
  TodayItemKind,
  { icon: LucideIcon; chip: string; text: string; motion: string }
> = {
  check_in: {
    icon: LogIn,
    chip: "border-primary/40 bg-primary/10 text-primary",
    text: "text-primary",
    motion: "icon-nudge",
  },
  check_out: {
    icon: LogOut,
    chip: "border-primary/30 bg-accent-gold/8 text-primary",
    text: "text-primary",
    motion: "icon-nudge",
  },
  housekeeping: {
    icon: BrushCleaning,
    chip: "border-lagoon/40 bg-lagoon/10 text-lagoon",
    text: "text-lagoon",
    motion: "icon-wiggle",
  },
};

export const TASK_KINDS: TodayItemKind[] = ["check_in", "check_out", "housekeeping"];
