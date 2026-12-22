import { ArrowRight, Handshake, Home, Luggage, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ContactTopic } from "@/services/contact-service";

const AUDIENCES = [
  { id: "owners", icon: Home, topic: "list_property", color: "bg-sun text-[#2c2119]" },
  { id: "investors", icon: TrendingUp, topic: "invest", color: "bg-lagoon text-white" },
  { id: "travelers", icon: Luggage, topic: "travel", color: "bg-clay text-white" },
  { id: "partners", icon: Handshake, topic: "general", color: "bg-[#2c2119] text-white" },
] as const;

const STEPS = ["one", "two", "three"] as const;

export function AudienceSection({ onContact }: { onContact: (topic: ContactTopic) => void }) {
  const { t } = useTranslation("landing");

  return (
    <section
      id="audiences"
      className="scroll-mt-20 bg-secondary px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-12 max-w-3xl font-display text-4xl font-medium leading-tight tracking-normal sm:text-5xl">
          {t("audiences.title")}
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {AUDIENCES.map(({ id, icon: Icon, topic, color }) => (
            <article key={id} className="flex flex-col gap-4 rounded-3xl bg-card p-7">
              <span
                className={`grid size-14 place-items-center rounded-b-xl rounded-t-full ${color}`}
              >
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="font-display text-2xl font-semibold tracking-normal">
                {t(`audiences.${id}.title`)}
              </h3>
              <p className="flex-1 text-[15px] leading-relaxed text-muted-foreground">
                {t(`audiences.${id}.body`)}
              </p>
              <button
                type="button"
                onClick={() => onContact(topic)}
                className="inline-flex cursor-pointer items-center gap-2 self-start text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                {t(`audiences.${id}.cta`)}
                <ArrowRight className="rtl-flip size-4" />
              </button>
            </article>
          ))}
        </div>

        <div className="mt-20 grid gap-10 lg:grid-cols-[1fr_2fr]">
          <h2 className="font-display text-3xl font-medium leading-tight tracking-normal sm:text-4xl">
            {t("steps.title")}
          </h2>
          <ol className="grid gap-8 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step} className="space-y-2 border-t-2 border-sun pt-5">
                <p className="font-semibold">
                  {index + 1}. {t(`steps.${step}.title`)}
                </p>
                <p className="text-[15px] leading-relaxed text-muted-foreground">
                  {t(`steps.${step}.body`)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
