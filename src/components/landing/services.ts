import { Building2, Compass, GraduationCap, KeyRound, Wrench, type LucideIcon } from "lucide-react";
import type { ContactTopic } from "@/services/contact-service";

/** The services on the homepage, in order. Their text lives under `landing:services.<id>`. */
export const SERVICES = [
  { id: "management", icon: KeyRound, topic: "list_property" },
  { id: "investment", icon: Building2, topic: "invest" },
  { id: "tourism", icon: Compass, topic: "travel" },
  { id: "maintenance", icon: Wrench, topic: "maintenance" },
  { id: "training", icon: GraduationCap, topic: "training" },
] as const satisfies readonly { id: string; icon: LucideIcon; topic: ContactTopic }[];

export type ServiceId = (typeof SERVICES)[number]["id"];

/** Scrolls to a homepage section by its element id. */
export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}
