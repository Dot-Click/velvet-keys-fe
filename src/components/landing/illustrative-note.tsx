import { Info } from "lucide-react";
import { useTranslation } from "react-i18next";

/**
 * The landing page's mockups use made-up (but internally consistent) figures. Say so plainly:
 * visitors, and the client reviewing the site, were taking them for real or "fictitious" data.
 */
export function IllustrativeNote({ className = "" }: { className?: string }) {
  const { t } = useTranslation("landing");
  return (
    <p
      role="note"
      className={`flex items-start gap-2 text-xs leading-relaxed text-muted-foreground ${className}`}
    >
      <Info className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
      <span>{t("illustrative.note")}</span>
    </p>
  );
}
