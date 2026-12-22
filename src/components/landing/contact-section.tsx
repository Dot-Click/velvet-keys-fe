import * as React from "react";
import { CheckCircle2, Mail, MessageCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { hasErrorCode } from "@/lib/apiClient";
import { CONTACT_TOPICS, sendContactEnquiry, type ContactTopic } from "@/services/contact-service";

/** Direct contact details, shown only once they are set for the deployment (see .env.example). */
const CONTACT_EMAIL = import.meta.env["VITE_CONTACT_EMAIL"] as string | undefined;
const CONTACT_WHATSAPP = import.meta.env["VITE_CONTACT_WHATSAPP"] as string | undefined;

type Status = "idle" | "sending" | "sent" | "failed" | "limited";

const FIELD = "h-12 rounded-xl border-input bg-background shadow-none";

export function ContactSection({
  topic,
  onTopicChange,
}: {
  topic: ContactTopic;
  onTopicChange: (topic: ContactTopic) => void;
}) {
  const { t, i18n } = useTranslation("landing");
  const [status, setStatus] = React.useState<Status>("idle");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    setStatus("sending");
    try {
      await sendContactEnquiry({
        name: text("name"),
        email: text("email"),
        phone: text("phone"),
        message: text("message"),
        website: text("website"),
        topic,
      });
      setStatus("sent");
    } catch (error) {
      setStatus(hasErrorCode(error, "RATE_LIMITED") ? "limited" : "failed");
    }
  }

  return (
    <section
      id="contact"
      className="scroll-mt-20 bg-[#fae1d3] px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div className="space-y-6">
          <h2 className="font-display text-4xl font-medium leading-tight tracking-normal sm:text-5xl">
            {t("contact.title")}
          </h2>
          <p className="text-base leading-relaxed text-[#54473a] sm:text-lg">{t("contact.body")}</p>
          {CONTACT_WHATSAPP && (
            <a
              href={`https://wa.me/${CONTACT_WHATSAPP.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 font-semibold text-primary hover:underline"
            >
              <MessageCircle className="size-5" aria-hidden="true" />
              <span dir="ltr">{CONTACT_WHATSAPP}</span>
            </a>
          )}
          {CONTACT_EMAIL && (
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="flex items-center gap-3 font-semibold text-primary hover:underline"
            >
              <Mail className="size-5" aria-hidden="true" />
              <span dir="ltr">{CONTACT_EMAIL}</span>
            </a>
          )}
          <img
            src="/images/home/executive-interior.jpg"
            alt=""
            loading="lazy"
            className="hidden h-72 w-full rounded-b-2xl rounded-t-[999px] object-cover lg:block"
          />
        </div>

        <div className="rounded-[2rem] bg-card p-6 sm:p-10">
          {status === "sent" ? (
            <div
              role="status"
              className="flex h-full flex-col items-start justify-center gap-4 py-12"
            >
              <CheckCircle2 className="size-12 text-lagoon" aria-hidden="true" />
              <h3 className="font-display text-3xl font-semibold tracking-normal">
                {t("contact.sentTitle")}
              </h3>
              <p className="text-muted-foreground">{t("contact.sentBody")}</p>
              <Button variant="outlineGold" onClick={() => setStatus("idle")}>
                {t("contact.another")}
              </Button>
            </div>
          ) : (
            <form onSubmit={(event) => void handleSubmit(event)} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="contact-topic" className="text-sm font-semibold">
                  {t("contact.topic")}
                </label>
                <Select
                  value={topic}
                  onValueChange={(value) => onTopicChange(value as ContactTopic)}
                  dir={i18n.dir()}
                >
                  <SelectTrigger id="contact-topic" className={FIELD}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CONTACT_TOPICS.map((value) => (
                      <SelectItem key={value} value={value}>
                        {t(`contact.topics.${value}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label htmlFor="contact-name" className="text-sm font-semibold">
                  {t("contact.name")}
                </label>
                <Input
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={120}
                  className={FIELD}
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="contact-email" className="text-sm font-semibold">
                    {t("contact.email")}
                  </label>
                  <Input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className={FIELD}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="contact-phone" className="text-sm font-semibold">
                    {t("contact.phone")}
                  </label>
                  <Input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    maxLength={40}
                    className={FIELD}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label htmlFor="contact-message" className="text-sm font-semibold">
                  {t("contact.message")}
                </label>
                <Textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  maxLength={3000}
                  className="rounded-xl bg-background px-4 py-3 shadow-none"
                />
              </div>
              {/* Hidden from people and screen readers; bots fill it in and are ignored */}
              <input
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              {(status === "failed" || status === "limited") && (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {status === "limited" ? t("contact.limited") : t("contact.failed")}
                </p>
              )}
              <Button
                type="submit"
                size="lg"
                disabled={status === "sending"}
                className="w-full border-sun bg-sun font-semibold text-[#2c2119] hover:bg-[#ffc659]"
              >
                {status === "sending" ? t("contact.sending") : t("contact.send")}
              </Button>
              <p className="text-xs text-muted-foreground">{t("contact.privacy")}</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
