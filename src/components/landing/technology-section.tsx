import { Link } from "@tanstack/react-router";
import { ChartNoAxesCombined, Eye, LayoutDashboard, Layers, Wrench } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { IllustrativeNote } from "./illustrative-note";
import { MONTH, PROPERTY_ROWS } from "./landing-figures";

const FEATURES = [
  { id: "dashboard", icon: LayoutDashboard },
  { id: "revenue", icon: ChartNoAxesCombined },
  { id: "maintenance", icon: Wrench },
  { id: "transparency", icon: Eye },
  { id: "central", icon: Layers },
] as const;

const LOCALES: Record<string, string> = { en: "en-GB", fr: "fr-FR", ar: "ar-MA" };

/** The one place the homepage talks about the software: it supports the services above. */
export function TechnologySection() {
  const { t, i18n } = useTranslation("landing");
  const number = new Intl.NumberFormat(LOCALES[i18n.language.slice(0, 2)] ?? "en-GB");
  const mad = (amount: number) => t("technology.mock.amount", { value: number.format(amount) });
  const largest = Math.max(...PROPERTY_ROWS.map((row) => row.str + row.ltr));

  const figures = [
    { key: "gross", label: t("technology.mock.gross"), value: MONTH.gross },
    { key: "commission", label: t("technology.mock.commission"), value: MONTH.commission },
    { key: "costs", label: t("technology.mock.costs"), value: MONTH.costs },
    { key: "net", label: t("technology.mock.net"), value: MONTH.net },
  ];

  return (
    <section id="technology" className="scroll-mt-20 px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className="font-display text-4xl font-medium leading-tight tracking-normal sm:text-5xl">
              {t("technology.title")}
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t("technology.body")}
            </p>
          </div>
          <ul className="space-y-5">
            {FEATURES.map(({ id, icon: Icon }) => (
              <li key={id} className="flex gap-4">
                <Icon className="mt-0.5 size-5 shrink-0 text-lagoon" aria-hidden="true" />
                <div>
                  <p className="font-semibold">{t(`technology.${id}.title`)}</p>
                  <p className="text-[15px] leading-relaxed text-muted-foreground">
                    {t(`technology.${id}.body`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-4">
            <Button asChild className="font-semibold">
              <Link to="/signup">{t("technology.signUp")}</Link>
            </Button>
            <Button asChild variant="outlineGold">
              <Link to="/login">{t("nav.signIn")}</Link>
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[2rem] bg-lagoon p-4 sm:p-7">
            <div className="space-y-6 rounded-2xl bg-card p-5 sm:p-7">
              <p className="font-display text-2xl font-semibold">{t("technology.mock.title")}</p>
              <dl className="grid grid-cols-2 gap-3">
                {figures.map(({ key, label, value }) => (
                  <div
                    key={key}
                    className={`rounded-xl p-4 ${key === "net" ? "bg-sun" : "bg-muted"}`}
                  >
                    <dt
                      className={`text-xs ${key === "net" ? "text-[#2c2119]" : "text-muted-foreground"}`}
                    >
                      {label}
                    </dt>
                    <dd className="mt-1 text-lg font-semibold tabular-nums sm:text-xl">
                      {mad(value)}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="space-y-3">
                <p className="text-sm font-semibold">{t("technology.mock.byProperty")}</p>
                {PROPERTY_ROWS.map((row) => (
                  <div key={row.id} className="space-y-1.5">
                    <div className="flex justify-between gap-3 text-sm">
                      <span dir="ltr">{row.name}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {mad(row.str + row.ltr)}
                      </span>
                    </div>
                    <div
                      className="flex h-2 overflow-hidden rounded-full bg-muted"
                      aria-hidden="true"
                    >
                      <span
                        className="bg-clay"
                        style={{ width: `${(row.str / largest) * 100}%` }}
                      />
                      <span className="bg-sun" style={{ width: `${(row.ltr / largest) * 100}%` }} />
                    </div>
                  </div>
                ))}
                <p className="flex flex-wrap gap-x-5 gap-y-1 pt-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-clay" />
                    {t("technology.mock.str")}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-sun" />
                    {t("technology.mock.ltr")}
                  </span>
                </p>
              </div>
            </div>
          </div>
          <IllustrativeNote />
        </div>
      </div>
    </section>
  );
}
