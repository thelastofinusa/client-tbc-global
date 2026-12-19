"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isAuthError } from "@neon/auth/next";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { AiOutlineLock } from "react-icons/ai";
import { FcGoogle } from "react-icons/fc";
import { HiOutlineUser, HiOutlineUserGroup } from "react-icons/hi2";
import { ImEye, ImEyeBlocked } from "react-icons/im";
import { MdOutlineAlternateEmail, MdPin } from "react-icons/md";
import { Button } from "~/components/shadcn/button";
import { Field, FieldError, FieldGroup } from "~/components/shadcn/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "~/components/shadcn/input-group";
import { Separator } from "~/components/shadcn/separator";
import { toast } from "~/components/shadcn/toast";
import { Eyebrow } from "~/components/shared/eyebrow";
import { authClient } from "~/lib/auth/client";
import { buildHref, getDiceBearAvatarUrl, safeNext } from "~/lib/utils";
import { type SchemaKey, type SchemaType, schema } from "~/lib/validators";

type AuthMethod = "google" | "email";

const LAST_AUTH_METHOD_KEY = "auth:last-method";

function readLastAuthMethod(): AuthMethod | null {
  try {
    const val = window.localStorage.getItem(LAST_AUTH_METHOD_KEY);
    return val === "google" || val === "email" ? val : null;
  } catch {
    return null;
  }
}

function writeLastAuthMethod(method: AuthMethod) {
  try {
    window.localStorage.setItem(LAST_AUTH_METHOD_KEY, method);
  } catch {
    // Ignore storage errors (private mode / quota).
  }
}

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Wrong email or password.",
  user_already_exists: "An account with this email already exists. Sign in instead.",
  weak_password: "Choose a stronger password (at least 8 characters).",
  INVALID_OTP: "That code isn’t right. Check the email and try again.",
  OTP_EXPIRED: "That code has expired. Send a new one.",
  TOO_MANY_ATTEMPTS: "Too many tries with that code. Send a new one.",
};

function errorMessage(error: unknown) {
  if (isAuthError(error)) {
    const raw = (error as { error?: { code?: string } }).error?.code;
    return MESSAGES[error.code ?? ""] ?? MESSAGES[raw ?? ""] ?? error.message;
  }
  if (error && typeof error === "object") {
    const err = error as {
      code?: string;
      message?: string;
      error?: { code?: string };
    };
    const code = err.code ?? err.error?.code ?? "";
    if (code && MESSAGES[code]) return MESSAGES[code];
    if (err.message) return err.message;
  }
  return "Something went wrong. Please try again.";
}

const AFTER_AUTH = "/dashboard";
const VERIFY_EMAIL_PATH = "/verify-email";

function buildVerifyHref(email: string, next: string | null) {
  const params = new URLSearchParams({ email });
  if (next) params.set("next", next);
  return `${VERIFY_EMAIL_PATH}?${params.toString()}`;
}

const copyByType: Record<
  SchemaKey,
  {
    eyebrow: string;
    title: string;
    description: string;
    submitLabel: string;
    loadingLabel: string;
    resetSubmitLabel?: string;
    resetLoadingLabel?: string;
  }
> = {
  "sign-up": {
    eyebrow: "Create an account",
    title: "Join the Family",
    description: "Register to stay connected and check in.",
    submitLabel: "Complete Registration",
    loadingLabel: "Creating account..",
  },
  "sign-in": {
    eyebrow: "Account access",
    title: "Sign in to your space",
    description: "Sign in to access your profile and check in.",
    submitLabel: "Access My Profile",
    loadingLabel: "Signing in..",
  },
  "forgot-password": {
    eyebrow: "Account recovery",
    title: "Forgot your password?",
    description: "Enter your email and we’ll send a one-time reset code.",
    submitLabel: "Send reset code",
    loadingLabel: "Sending reset code..",
    resetSubmitLabel: "Reset password",
    resetLoadingLabel: "Updating password..",
  },
  "verify-email": {
    eyebrow: "Email verification",
    title: "Verify your email",
    description: "Enter the code we sent to finish setting up your account.",
    submitLabel: "Verify & continue",
    loadingLabel: "Verifying..",
  },
};

const defaultValuesByType = {
  "sign-up": {
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  },
  "sign-in": {
    email: "",
    password: "",
  },
  "forgot-password": {
    step: "request",
    email: "",
  },
  "verify-email": {
    email: "",
    otp: "",
  },
} satisfies {
  [K in SchemaKey]: SchemaType[K];
};

const LastUsedBadge: React.FC<{ className?: string }> = ({ className }) => (
  <span
    className={`border-background pointer-events-none absolute -top-2 right-2.5 rounded-full border-2 px-2 py-0.75 text-[10px] leading-none font-semibold tracking-wide uppercase ${className ?? ""}`}
  >
    Last used
  </span>
);

export const AuthForm: React.FC<{
  type: SchemaKey;
  forgotPasswordHref?: string;
  signInHref?: string;
}> = ({ type, forgotPasswordHref = "/forgot-password", signInHref = "/sign-in" }) => {
  const copy = copyByType[type];
  const isForgot = type === "forgot-password";
  const isVerify = type === "verify-email";
  const isSocialAllowed = !isForgot && !isVerify;

  const [showPassword, setShowPassword] = React.useState(false);
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const emailFromQuery = searchParams.get("email")?.trim() ?? "";
  const afterAuth = next ?? AFTER_AUTH;

  const [pending, setPending] = React.useState<AuthMethod | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [lastMethod, setLastMethod] = React.useState<AuthMethod | null>(null);

  React.useEffect(() => {
    setLastMethod(readLastAuthMethod());
  }, []);

  const form = useForm<SchemaType[typeof type]>({
    resolver: zodResolver(schema[type]),
    defaultValues:
      type === "verify-email"
        ? ({ email: emailFromQuery, otp: "" } as SchemaType[typeof type])
        : defaultValuesByType[type],
  });

  React.useEffect(() => {
    if (type === "verify-email" && emailFromQuery) {
      form.setValue("email" as never, emailFromQuery as never);
    }
  }, [type, emailFromQuery, form]);

  const forgotValues =
    type === "forgot-password" ? (form.watch() as SchemaType["forgot-password"]) : null;
  const isOtpStep = forgotValues?.step === "reset";

  async function run(kind: AuthMethod, action: () => Promise<unknown>) {
    setPending(kind);
    setError(null);
    try {
      await action();
    } catch (e) {
      const msg = errorMessage(e);
      setError(msg);
      toast.add({
        type: "error",
        title: "Something went wrong",
        description: msg,
      });
      setPending(null);
    }
  }

  function google() {
    writeLastAuthMethod("google");
    setLastMethod("google");
    run("google", () =>
      authClient.signIn.social({
        provider: "google",
        callbackURL: new URL(afterAuth, location.href).href,
      }),
    );
  }

  async function sendResetCode(to: string) {
    const trimmed = to.trim();
    await run("email", async () => {
      const res = await authClient.forgetPassword.emailOtp({ email: trimmed });
      if (res?.error) throw res.error;

      form.reset({
        step: "reset",
        email: trimmed,
        otp: "",
        password: "",
      } as SchemaType["forgot-password"]);

      toast.add({
        type: "info",
        title: "Reset code sent",
        description: `We sent a code to ${trimmed}.`,
      });
      setPending(null);
    });
  }

  async function resendVerificationCode(to: string) {
    const trimmed = to.trim();
    if (!trimmed) {
      setError("Enter your email address first.");
      return;
    }
    await run("email", async () => {
      const res = await authClient.emailOtp.sendVerificationOtp({
        email: trimmed,
        type: "email-verification",
      });
      if (res?.error) throw res.error;

      toast.add({
        type: "info",
        title: "Verification code sent",
        description: `We sent a new code to ${trimmed}.`,
      });
      setPending(null);
    });
  }

  async function onSubmit(data: SchemaType[typeof type]) {
    if (type === "verify-email") {
      const values = data as SchemaType["verify-email"];
      const email = values.email.trim();
      await run("email", async () => {
        const res = await authClient.emailOtp.verifyEmail({
          email,
          otp: values.otp.trim(),
        });
        if (res?.error) throw res.error;

        toast.add({
          type: "success",
          title: "Email verified",
          description: "Welcome in — redirecting to your dashboard.",
        });
        location.assign(afterAuth);
      });
      return;
    }

    if (type === "forgot-password") {
      const values = data as SchemaType["forgot-password"];
      if (values.step === "request") {
        await sendResetCode(values.email);
        return;
      }

      const email = values.email.trim();
      await run("email", async () => {
        const resetRes = await authClient.emailOtp.resetPassword({
          email,
          otp: values.otp.trim(),
          password: values.password,
        });
        if (resetRes?.error) throw resetRes.error;

        const signInRes = await authClient.signIn.email({
          email,
          password: values.password,
        });
        if (signInRes?.error) throw signInRes.error;

        writeLastAuthMethod("email");
        setLastMethod("email");

        toast.add({
          type: "success",
          title: "Password updated",
          description: "Signing you in...",
        });
        location.assign(afterAuth);
      });
      return;
    }

    await run("email", async () => {
      if (type === "sign-up") {
        const signUpData = data as SchemaType["sign-up"];
        const fullName =
          [signUpData.firstName?.trim(), signUpData.lastName?.trim()].filter(Boolean).join(" ") ||
          "Member";

        const email = signUpData.email.trim();
        const res = await authClient.signUp.email({
          name: fullName,
          email,
          password: signUpData.password,
          image: getDiceBearAvatarUrl(),
        });

        if (res?.error) throw res.error;

        writeLastAuthMethod("email");
        setLastMethod("email");

        const otpRes = await authClient.emailOtp.sendVerificationOtp({
          email,
          type: "email-verification",
        });

        toast.add({
          type: "success",
          title: "Account created!",
          description: otpRes?.error
            ? "Check your account to request a verification code."
            : `We sent a verification code to ${email}.`,
        });

        location.assign(buildVerifyHref(email, next));
        return;
      }

      const signInData = data as SchemaType["sign-in"];
      const email = signInData.email.trim();

      const res = await authClient.signIn.email({
        email,
        password: signInData.password,
      });
      if (res?.error) throw res.error;

      writeLastAuthMethod("email");
      setLastMethod("email");

      toast.add({
        type: "success",
        title: "Signed in!",
        description: `Welcome back, ${email}`,
      });

      location.assign(afterAuth);
    });
  }

  const formLoading = pending !== null || form.formState.isSubmitting;
  const verifyEmailValue =
    type === "verify-email" ? (form.watch("email" as never) as unknown as string) : "";

  return (
    <form
      id={`auth-form-${type}`}
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-1.5">
        <Eyebrow lineClass="bg-primary" label={copy.eyebrow} />
        <h2 className="mt-2 font-serif text-3xl leading-[1.05] font-extrabold tracking-[-0.06em]">
          {isOtpStep ? "Reset your password" : copy.title}
        </h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {isOtpStep && forgotValues ? (
            <>
              Enter the code emailed to{" "}
              <span className="text-foreground font-medium">{forgotValues.email}</span> and choose a
              new password.
            </>
          ) : isVerify && emailFromQuery ? (
            <>
              Enter the verification code sent to{" "}
              <span className="text-foreground font-medium">{emailFromQuery}</span>.
            </>
          ) : (
            copy.description
          )}
        </p>
      </div>

      {isSocialAllowed && (
        <>
          <div className="relative w-full">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={google}
              disabled={formLoading}
              isLoading={pending === "google"}
              loadingTxt="Redirecting.."
              className="w-full justify-center text-[13px]"
            >
              <FcGoogle className="size-4.5" />
              <span>Continue with Google</span>
            </Button>
            {lastMethod === "google" && pending !== "google" && (
              <LastUsedBadge className="bg-primary text-white" />
            )}
          </div>

          <div className="flex items-center gap-4">
            <Separator orientation="horizontal" className="flex-1" />
            <span className="text-muted-foreground text-xs">or use your email</span>
            <Separator orientation="horizontal" className="flex-1" />
          </div>
        </>
      )}

      <FieldGroup className="gap-3">
        {type === "sign-up" && (
          <div className="grid grid-cols-2 gap-3">
            <Controller
              name="firstName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <InputGroup className="bg-card">
                    <InputGroupAddon>
                      <HiOutlineUser />
                    </InputGroupAddon>
                    <InputGroupInput
                      {...field}
                      id={`auth-first-name-${type}`}
                      type="text"
                      aria-invalid={fieldState.invalid}
                      placeholder="First Name"
                      autoComplete="given-name"
                      disabled={formLoading}
                    />
                  </InputGroup>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="lastName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <InputGroup className="bg-card">
                    <InputGroupAddon>
                      <HiOutlineUserGroup />
                    </InputGroupAddon>
                    <InputGroupInput
                      {...field}
                      id={`auth-last-name-${type}`}
                      type="text"
                      aria-invalid={fieldState.invalid}
                      placeholder="Last Name"
                      autoComplete="family-name"
                      disabled={formLoading}
                    />
                  </InputGroup>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>
        )}

        {!isOtpStep && (
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <InputGroup className="bg-card">
                  <InputGroupAddon>
                    <MdOutlineAlternateEmail />
                  </InputGroupAddon>
                  <InputGroupInput
                    {...field}
                    id={`auth-email-${type}`}
                    type="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="you@example.com"
                    autoComplete="email"
                    disabled={formLoading || (isVerify && Boolean(emailFromQuery))}
                  />
                </InputGroup>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        )}

        {((isForgot && isOtpStep) || isVerify) && (
          <Controller
            name="otp"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <InputGroup className="bg-card">
                  <InputGroupAddon>
                    <MdPin />
                  </InputGroupAddon>
                  <InputGroupInput
                    {...field}
                    id={`auth-otp-${type}`}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    aria-invalid={fieldState.invalid}
                    placeholder="6-digit code"
                    disabled={formLoading}
                    className="tracking-widest"
                  />
                </InputGroup>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        )}

        {(!isForgot && !isVerify) || isOtpStep ? (
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="gap-1.5">
                {type === "sign-in" && (
                  <div className="flex items-center justify-between px-0.5">
                    <label
                      htmlFor={`auth-password-${type}`}
                      className="text-muted-foreground text-xs font-medium"
                    >
                      Password
                    </label>
                    <Link
                      href={
                        buildHref(forgotPasswordHref, next) as React.ComponentProps<
                          typeof Link
                        >["href"]
                      }
                      className="text-muted-foreground hover:text-foreground text-xs underline-offset-4 hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                )}
                <InputGroup className="bg-card">
                  <InputGroupAddon>
                    <AiOutlineLock />
                  </InputGroupAddon>
                  <InputGroupInput
                    {...field}
                    id={`auth-password-${type}`}
                    type={showPassword ? "text" : "password"}
                    aria-invalid={fieldState.invalid}
                    placeholder={type === "sign-in" ? "Your password" : "At least 8 characters"}
                    disabled={formLoading}
                    autoComplete={type === "sign-in" ? "current-password" : "new-password"}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      type="button"
                      disabled={formLoading}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? <ImEye /> : <ImEyeBlocked />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        ) : null}

        {error && (
          <div
            role="alert"
            className="border-destructive/30 bg-destructive/10 rounded-lg border p-3"
          >
            <p className="text-destructive text-[13px] font-medium">{error}</p>
          </div>
        )}

        <div className="relative w-full">
          <Button
            type="submit"
            size="lg"
            variant="red"
            disabled={formLoading}
            isLoading={pending === "email" || form.formState.isSubmitting}
            loadingTxt={
              isOtpStep ? (copy.resetLoadingLabel ?? copy.loadingLabel) : copy.loadingLabel
            }
            className="w-full text-[13px]"
          >
            <span>
              {isOtpStep ? (copy.resetSubmitLabel ?? copy.submitLabel) : copy.submitLabel}
            </span>
          </Button>
          {isSocialAllowed && lastMethod === "email" && !formLoading && (
            <LastUsedBadge className="bg-destructive text-destructive-foreground" />
          )}
        </div>

        {isVerify && (
          <div className="text-muted-foreground mt-1 flex items-center justify-between text-xs">
            <button
              type="button"
              disabled={formLoading || !verifyEmailValue.trim()}
              onClick={() => resendVerificationCode(verifyEmailValue)}
              className="hover:text-foreground underline underline-offset-4 disabled:opacity-50"
            >
              Resend code
            </button>
            <Link
              href={buildHref(signInHref, next) as React.ComponentProps<typeof Link>["href"]}
              className="text-foreground font-medium underline underline-offset-4"
            >
              Back to sign in
            </Link>
          </div>
        )}

        {isForgot && (
          <div className="text-muted-foreground mt-1 flex justify-center gap-4 text-xs">
            {isOtpStep && forgotValues ? (
              <>
                <button
                  type="button"
                  disabled={formLoading}
                  onClick={() => sendResetCode(forgotValues.email)}
                  className="hover:text-foreground underline underline-offset-4"
                >
                  Resend code
                </button>
                <button
                  type="button"
                  disabled={formLoading}
                  onClick={() => {
                    setError(null);
                    form.reset({
                      step: "request",
                      email: forgotValues.email,
                    });
                  }}
                  className="hover:text-foreground underline underline-offset-4"
                >
                  Use another email
                </button>
              </>
            ) : (
              <Link
                href={buildHref(signInHref, next) as React.ComponentProps<typeof Link>["href"]}
                className="text-foreground font-medium underline underline-offset-4"
              >
                Back to sign in
              </Link>
            )}
          </div>
        )}
      </FieldGroup>
    </form>
  );
};
