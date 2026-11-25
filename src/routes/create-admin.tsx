import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, KeyRound, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  AuthAlert,
  AuthField,
  authInputClassName,
  fieldErrorId,
} from "@/components/auth/auth-field";
import { AuthHeading, AuthLayout, authPrimaryButtonClassName } from "@/components/auth/auth-layout";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrengthMeter } from "@/components/auth/password-strength-meter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isApiError } from "@/lib/apiClient";
import {
  createAdminCodeSchema,
  createAdminPasswordSchema,
  type CreateAdminCodeValues,
  type CreateAdminPasswordValues,
} from "@/lib/auth-validation";
import { createAdminAccount, verifyAdminCreateCode } from "@/services/admin-signup-service";

export const Route = createFileRoute("/create-admin")({
  head: () => ({
    meta: [{ title: "Create admin account — Velvet Keys" }],
  }),
  component: CreateAdminPage,
});

type Step = "code" | "password" | "success";

function CreateAdminPage() {
  const [step, setStep] = useState<Step>("code");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");

  return (
    <AuthLayout>
      {step === "code" && (
        <CodeStep
          onVerified={(values) => {
            setEmail(values.email);
            setCode(values.code);
            setStep("password");
          }}
        />
      )}
      {step === "password" && (
        <PasswordStep email={email} code={code} onCreated={() => setStep("success")} />
      )}
      {step === "success" && <SuccessStep />}
    </AuthLayout>
  );
}

function CodeStep({ onVerified }: { onVerified: (values: CreateAdminCodeValues) => void }) {
  const { t } = useTranslation("auth");
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateAdminCodeValues>({
    resolver: zodResolver(createAdminCodeSchema),
    defaultValues: { email: "", code: "" },
  });

  async function onSubmit(values: CreateAdminCodeValues) {
    setFormError(null);
    try {
      await verifyAdminCreateCode(values.email, values.code);
      onVerified(values);
    } catch (caught) {
      if (isApiError(caught) && caught.code === "INVALID_ADMIN_CODE") {
        setError("code", { message: "createAdmin.errorInvalidCode" }, { shouldFocus: true });
      } else {
        setFormError(t("createAdmin.errorGeneric"));
      }
    }
  }

  return (
    <div className="space-y-6">
      <AuthHeading
        icon={
          <div className="grid size-14 place-items-center rounded-full border border-primary/30 bg-[#141414]">
            <ShieldCheck className="size-6 text-primary" />
          </div>
        }
        eyebrow={t("createAdmin.eyebrow")}
        title={t("createAdmin.codeTitle")}
        description={t("createAdmin.codeSubtitle")}
      />

      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        {formError && <AuthAlert>{formError}</AuthAlert>}

        <AuthField
          id="email"
          label={t("fields.email")}
          error={errors.email?.message ? t(errors.email.message) : undefined}
        >
          <Input
            id="email"
            type="email"
            autoComplete="email"
            dir="ltr"
            autoFocus
            placeholder={t("fields.emailPlaceholder")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? fieldErrorId("email") : undefined}
            className={authInputClassName}
            {...register("email")}
          />
        </AuthField>

        <AuthField
          id="code"
          label={t("createAdmin.codeLabel")}
          error={errors.code?.message ? t(errors.code.message) : undefined}
        >
          <Input
            id="code"
            type="text"
            autoComplete="off"
            dir="ltr"
            placeholder={t("createAdmin.codePlaceholder")}
            aria-invalid={Boolean(errors.code)}
            aria-describedby={errors.code ? fieldErrorId("code") : undefined}
            className={authInputClassName}
            {...register("code")}
          />
        </AuthField>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className={authPrimaryButtonClassName}
        >
          <span>{isSubmitting ? t("createAdmin.verifying") : t("createAdmin.verify")}</span>
          <ArrowRight className="size-4 ms-2 rtl-flip" />
        </Button>
      </form>
    </div>
  );
}

function PasswordStep({
  email,
  code,
  onCreated,
}: {
  email: string;
  code: string;
  onCreated: () => void;
}) {
  const { t } = useTranslation("auth");
  const [formError, setFormError] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateAdminPasswordValues>({
    resolver: zodResolver(createAdminPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  async function onSubmit(values: CreateAdminPasswordValues) {
    setFormError(false);
    try {
      await createAdminAccount(email, code, values.password);
      onCreated();
    } catch {
      // The code was already verified in step 1; a failure here (expired rate
      // limit window, server error) gets a generic message, not a code re-prompt.
      setFormError(true);
    }
  }

  return (
    <div className="space-y-6">
      <AuthHeading
        icon={
          <div className="grid size-14 place-items-center rounded-full border border-primary/30 bg-[#141414]">
            <KeyRound className="size-6 text-primary" />
          </div>
        }
        eyebrow={t("createAdmin.eyebrow")}
        title={t("createAdmin.passwordTitle")}
        description={t("createAdmin.passwordSubtitle", { email })}
      />

      <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        {formError && <AuthAlert>{t("createAdmin.errorGeneric")}</AuthAlert>}

        <AuthField
          id="password"
          label={t("fields.password")}
          error={errors.password?.message ? t(errors.password.message) : undefined}
          hint={<PasswordStrengthMeter id="password-strength" password={watch("password")} />}
        >
          <PasswordInput
            id="password"
            autoComplete="new-password"
            autoFocus
            placeholder={t("fields.passwordPlaceholder")}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? fieldErrorId("password") : "password-strength"}
            {...register("password")}
          />
        </AuthField>

        <AuthField
          id="confirmPassword"
          label={t("fields.confirmPassword")}
          error={errors.confirmPassword?.message ? t(errors.confirmPassword.message) : undefined}
        >
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            placeholder={t("fields.confirmPasswordPlaceholder")}
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? fieldErrorId("confirmPassword") : undefined}
            {...register("confirmPassword")}
          />
        </AuthField>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className={authPrimaryButtonClassName}
        >
          <span>{isSubmitting ? t("createAdmin.submitting") : t("createAdmin.submit")}</span>
          <ArrowRight className="size-4 ms-2 rtl-flip" />
        </Button>
      </form>
    </div>
  );
}

function SuccessStep() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();

  return (
    <div className="space-y-8 text-center">
      <div className="mx-auto grid size-20 place-items-center rounded-full border border-primary/40 bg-primary/10 shadow-[0_0_40px_rgba(212,175,55,0.2)]">
        <CheckCircle2 className="size-9 text-primary" />
      </div>
      <div className="space-y-3">
        <p className="text-label-caps text-primary">{t("createAdmin.eyebrow")}</p>
        <h2 className="font-display text-3xl uppercase tracking-[0.14em] text-[#F8F9FA]">
          {t("createAdmin.successTitle")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("createAdmin.successBody")}</p>
      </div>
      <Button
        type="button"
        size="lg"
        onClick={() => void navigate({ to: "/login", replace: true })}
        className={authPrimaryButtonClassName}
      >
        <span>{t("createAdmin.signIn")}</span>
        <ArrowRight className="size-4 ms-2 rtl-flip" />
      </Button>
      <Link
        to="/"
        className="block text-center text-xs uppercase tracking-[0.16em] text-muted-foreground hover:text-primary"
      >
        {t("publicPortal")}
      </Link>
    </div>
  );
}
