import { ArrowRight, Check } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ContactTopic } from "@/services/contact-service";
import { DesertScene, MaintenanceScene } from "./service-illustrations";
import { SERVICES, type ServiceId } from "./services";

const POINTS = ["p1", "p2", "p3", "p4", "p5"] as const;

/** Panel tint and picture shape per service, so the page does not repeat one card five times. */
const LOOK: Record<ServiceId, { panel: string; shape: string }> = {
  management: { panel: "bg-[#fbeed2]", shape: "rounded-b-2xl rounded-t-[999px]" },
  investment: { panel: "bg-[#e3f0ea]", shape: "rounded-2xl" },
  tourism: { panel: "bg-[#fae1d3]", shape: "rounded-b-2xl rounded-t-[999px]" },
  maintenance: { panel: "bg-[#e3f0ea]", shape: "rounded-2xl" },
  training: { panel: "bg-[#fbeed2]", shape: "rounded-2xl rounded-ss-[140px] rounded-ee-[140px]" },
};

function Photo({ src, alt, className }: { src: string; alt: string; className: string }) {
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cn("object-cover", className)}
    />
  );
}

export function ServicesSection({ onContact }: { onContact: (topic: ContactTopic) => void }) {
  const { t } = useTranslation("landing");

  const picture = (id: ServiceId, className: string): ReactNode => {
    const alt = t(`services.${id}.imageAlt`);
    switch (id) {
      case "management":
        return (
          <Photo src="/images/home/property-gardencourt.jpg" alt={alt} className={className} />
        );
      case "investment":
        return <Photo src="/images/home/property-skyline.jpg" alt={alt} className={className} />;
      case "tourism":
        return <DesertScene label={alt} className={className} />;
      case "maintenance":
        return <MaintenanceScene label={alt} className={className} />;
      case "training":
        return <Photo src="/images/home/property-aurora.jpg" alt={alt} className={className} />;
    }
  };

  return (
    <section id="services" className="scroll-mt-20 px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 max-w-3xl space-y-4 lg:mb-16">
          <h2 className="font-display text-4xl font-medium leading-tight tracking-normal sm:text-5xl">
            {t("services.title")}
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("services.subtitle")}
          </p>
        </div>

        <div className="space-y-6 lg:space-y-8">
          {SERVICES.map(({ id, icon: Icon, topic }, index) => (
            <article
              key={id}
              id={`service-${id}`}
              className={cn(
                "grid scroll-mt-24 items-center gap-8 rounded-[2rem] p-5 sm:p-8 lg:grid-cols-2 lg:gap-14 lg:p-12",
                LOOK[id].panel,
              )}
            >
              <div className={cn("relative", index % 2 === 1 && "lg:order-2")}>
                {picture(id, cn("h-72 w-full sm:h-96 lg:h-[460px]", LOOK[id].shape))}
                {id === "tourism" && (
                  <Photo
                    src="/images/home/tangier-terrace-night.jpg"
                    alt={t("services.tourism.imageAlt2")}
                    className="absolute -bottom-3 end-3 h-28 w-40 rounded-2xl border-[5px] border-[#fae1d3] sm:h-40 sm:w-60"
                  />
                )}
              </div>

              <div className="space-y-5">
                <span className="grid size-12 place-items-center rounded-full bg-card text-clay">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="font-display text-3xl font-medium leading-tight tracking-normal sm:text-4xl">
                  {t(`services.${id}.title`)}
                </h3>
                <p className="leading-relaxed text-[#54473a]">{t(`services.${id}.body`)}</p>
                <ul className="space-y-3">
                  {POINTS.filter((point) => t(`services.${id}.${point}`, "") !== "").map(
                    (point) => (
                      <li key={point} className="flex items-start gap-3 font-medium">
                        <Check className="mt-1 size-4 shrink-0 text-lagoon" aria-hidden="true" />
                        {t(`services.${id}.${point}`)}
                      </li>
                    ),
                  )}
                </ul>
                <Button onClick={() => onContact(topic)} className="mt-2 font-semibold">
                  {t(`services.${id}.cta`)}
                  <ArrowRight className="rtl-flip" />
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
