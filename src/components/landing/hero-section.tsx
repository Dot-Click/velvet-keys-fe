import { motion } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { LUXURY_EASE } from "@/lib/motion";
import type { ContactTopic } from "@/services/contact-service";
import { SERVICES, scrollToSection } from "./services";

export function HeroSection({
  introDone,
  onContact,
}: {
  introDone: boolean;
  onContact: (topic: ContactTopic) => void;
}) {
  const { t } = useTranslation("landing");

  return (
    <section className="relative overflow-hidden px-5 pb-16 pt-28 sm:px-8 lg:px-12 lg:pb-20 lg:pt-32">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="space-y-7">
          <p className="text-sm font-semibold text-clay">{t("hero.tag")}</p>
          <h1 className="font-display text-[2.6rem] font-medium leading-[1.05] tracking-normal text-foreground sm:text-6xl xl:text-7xl">
            {t("hero.headline")}
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("hero.subcopy")}
          </p>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
            <Button
              size="lg"
              onClick={() => scrollToSection("services")}
              className="border-sun bg-sun font-semibold text-[#2c2119] hover:bg-[#ffc659]"
            >
              {t("cta.explore")}
              <ArrowDown />
            </Button>
            <Button size="lg" variant="outlineGold" onClick={() => onContact("list_property")}>
              {t("cta.list")}
            </Button>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-[15px] font-semibold text-primary">
            <button
              type="button"
              onClick={() => onContact("invest")}
              className="inline-flex cursor-pointer items-center gap-2 underline-offset-4 hover:underline"
            >
              {t("cta.invest")}
              <ArrowRight className="rtl-flip size-4" />
            </button>
            <button
              type="button"
              onClick={() => onContact("general")}
              className="inline-flex cursor-pointer items-center gap-2 underline-offset-4 hover:underline"
            >
              {t("cta.contact")}
              <ArrowRight className="rtl-flip size-4" />
            </button>
          </div>
        </div>

        {/* The sun comes up behind the courtyard arch once the intro is over */}
        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <motion.div
            aria-hidden="true"
            className="absolute -top-8 end-2 size-52 rounded-full bg-sun sm:size-72 lg:-top-12"
            initial={{ y: 160 }}
            animate={introDone ? { y: 0 } : {}}
            transition={{ duration: 1.8, ease: LUXURY_EASE }}
          />
          <img
            src="/images/home/riad-courtyard-dusk.jpg"
            alt={t("hero.imageAlt")}
            width={1376}
            height={768}
            fetchPriority="high"
            className="relative ms-auto h-[400px] w-[82%] rounded-b-3xl rounded-t-[999px] object-cover shadow-(--shadow-card) sm:h-[560px]"
          />
          <img
            src="/images/home/property-harbour.jpg"
            alt={t("hero.imageAlt2")}
            width={1200}
            height={796}
            className="absolute bottom-8 start-0 h-40 w-[46%] rounded-2xl border-[6px] border-background object-cover shadow-(--shadow-card) sm:h-56"
          />
        </div>
      </div>

      <nav
        aria-label={t("services.title")}
        className="mx-auto mt-14 grid max-w-7xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        {SERVICES.map(({ id, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => scrollToSection(`service-${id}`)}
            className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border bg-card p-4 text-start text-sm font-semibold leading-snug text-foreground hover:border-primary/60 hover:bg-accent"
          >
            <Icon className="size-5 shrink-0 text-clay" aria-hidden="true" />
            {t(`services.${id}.title`)}
          </button>
        ))}
      </nav>
    </section>
  );
}
