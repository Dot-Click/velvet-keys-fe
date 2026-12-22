import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { useTranslation } from "react-i18next";
import { AudienceSection } from "@/components/landing/audience-section";
import { ContactSection } from "@/components/landing/contact-section";
import { HeroSection } from "@/components/landing/hero-section";
import { IntroMonogramLoader } from "@/components/landing/intro-monogram-loader";
import { LandingNav } from "@/components/landing/landing-nav";
import { LuxuryFooter } from "@/components/landing/luxury-footer";
import { ServicesSection } from "@/components/landing/services-section";
import { scrollToSection } from "@/components/landing/services";
import { SmoothScrollProvider } from "@/components/landing/smooth-scroll-provider";
import { TechnologySection } from "@/components/landing/technology-section";
import { ZelligeDivider } from "@/components/landing/zellige-divider";
import type { ContactTopic } from "@/services/contact-service";

const TITLE = "Velvet Keys | Real Estate, Property Management & Experiences in Morocco";
const DESCRIPTION =
  "Property management, real estate investment, tourism, maintenance and professional training in Morocco, from one partner.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/images/home/riad-courtyard-dusk.jpg" },
      { property: "og:image:width", content: "1376" },
      { property: "og:image:height", content: "768" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "/images/home/riad-courtyard-dusk.jpg" },
    ],
  }),
  component: PublicLandingPage,
});

function PublicLandingPage() {
  const { t, i18n } = useTranslation("landing");
  const [introDone, setIntroDone] = React.useState(false);
  const [topic, setTopic] = React.useState<ContactTopic>("general");

  // The head above is fixed at build time, so the tab title follows the chosen language here
  React.useEffect(() => {
    document.title = t("pageTitle");
  }, [t, i18n.language]);

  /** Every call to action ends at the contact form, with its subject already chosen. */
  const contactAbout = (next: ContactTopic) => {
    setTopic(next);
    scrollToSection("contact");
  };

  return (
    <SmoothScrollProvider>
      <div className="min-h-screen bg-background text-foreground">
        <IntroMonogramLoader onComplete={() => setIntroDone(true)} />
        <LandingNav onListProperty={() => contactAbout("list_property")} />
        <main>
          <HeroSection introDone={introDone} onContact={contactAbout} />
          <ZelligeDivider />
          <ServicesSection onContact={contactAbout} />
          <AudienceSection onContact={contactAbout} />
          <TechnologySection />
          <ContactSection topic={topic} onTopicChange={setTopic} />
        </main>
        <LuxuryFooter />
      </div>
    </SmoothScrollProvider>
  );
}
