import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LogoHorizontal } from "@/components/brand";
import { SERVICES, scrollToSection } from "./services";

const linkClass =
  "cursor-pointer text-start text-foreground/80 hover:text-foreground hover:underline";

/** Closes the page on the brand's own ebony and gold. */
export function LuxuryFooter() {
  const { t } = useTranslation("landing");

  return (
    <footer className="dark bg-[#2c2119] px-5 py-14 text-foreground sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1.2fr_1fr]">
          <div className="space-y-4">
            <LogoHorizontal size="md" />
            <p className="max-w-sm text-sm leading-relaxed text-foreground/75">
              {t("footer.editorial")}
            </p>
          </div>
          <nav aria-label={t("nav.services")} className="flex flex-col gap-3 text-sm">
            <p className="font-semibold text-primary">{t("nav.services")}</p>
            {SERVICES.map(({ id }) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollToSection(`service-${id}`)}
                className={linkClass}
              >
                {t(`services.${id}.title`)}
              </button>
            ))}
          </nav>
          <nav aria-label={t("footer.linksLabel")} className="flex flex-col gap-3 text-sm">
            <p className="font-semibold text-primary">{t("footer.linksLabel")}</p>
            <button type="button" onClick={() => scrollToSection("contact")} className={linkClass}>
              {t("cta.contact")}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("technology")}
              className={linkClass}
            >
              {t("nav.technology")}
            </button>
            <Link to="/login" className={linkClass}>
              {t("footer.signIn")}
            </Link>
            <Link to="/signup" className={linkClass}>
              {t("footer.signUp")}
            </Link>
          </nav>
        </div>
        <div className="mt-12 flex flex-col justify-between gap-2 border-t border-white/15 pt-6 text-xs text-foreground/70 sm:flex-row">
          <span>{t("footer.copyright")}</span>
          <span>{t("footer.locations")}</span>
        </div>
      </div>
    </footer>
  );
}
