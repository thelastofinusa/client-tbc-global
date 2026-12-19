"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isAuthError } from "@neon/auth/next";
import { useSearchParams } from "next/navigation";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { AiOutlineLock } from "react-icons/ai";
import { FcGoogle } from "react-icons/fc";
import { HiOutlineUser, HiOutlineUserGroup } from "react-icons/hi2";
import { ImEye, ImEyeBlocked } from "react-icons/im";
import { MdOutlineAlternateEmail } from "react-icons/md";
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
import { schema, type SchemaType } from "~/lib/validators";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Wrong email or password.",
  user_already_exists:
    "An account with this email already exists. Sign in instead.",
  weak_password: "Choose a stronger password (at least 8 characters).",
  // Raw Better Auth codes (the SDK keeps them on `error.error.code`).
  INVALID_OTP: "That code isn’t right. Check the email and try again.",
  OTP_EXPIRED: "That code has expired. Send a new one.",
  TOO_MANY_ATTEMPTS: "Too many tries with that code. Send a new one.",
};

function errorMessage(error: unknown) {
  if (isAuthError(error)) {
    const raw = (error as { error?: { code?: string } }).error?.code;
    return MESSAGES[error.code ?? ""] ?? MESSAGES[raw ?? ""] ?? error.message;
  }
  return "Something went wrong. Please try again.";
}

// Google sign-in is finished by proxy.ts, which matches any path that carries Neon's session verifier.
const AFTER_AUTH = "/account";

/** `?next=` from the URL, if it's a path on this site (`//host` and `/\host` would leave it). */
const safeNext = (next: string | null) =>
  next && /^\/(?![/\\])/.test(next) ? next : null;

const copyByType: Record<
  "sign-in" | "sign-up",
  { eyebrow: string; title: string; description: string; submitLabel: string }
> = {
  "sign-up": {
    eyebrow: "Create an account",
    title: "Join the Family",
    description: "Register to stay connected and check in.",
    submitLabel: "Complete Registration",
  },
  "sign-in": {
    eyebrow: "Account access",
    title: "Sign in to your space",
    description: "Sign in to access your profile and check in.",
    submitLabel: "Access My Profile",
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
} satisfies {
  [K in "sign-in" | "sign-up"]: SchemaType[K];
};

export const AuthForm: React.FC<{ type: "sign-in" | "sign-up" }> = ({
  type,
}) => {
  const copy = copyByType[type];
  const [showPassword, setShowPassword] = React.useState(false);
  const next = safeNext(useSearchParams().get("next"));
  const afterAuth = next ?? AFTER_AUTH;
  const [pending, setPending] = React.useState<"google" | "email" | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const form = useForm<SchemaType[typeof type]>({
    resolver: zodResolver(schema[type]),
    defaultValues: defaultValuesByType[type],
  });

  async function run(
    kind: "google" | "email",
    action: () => Promise<unknown>,
  ) {
    setPending(kind);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(errorMessage(e));
      setPending(null);
    }
  }

  function google() {
    // Navigates to Google; on success we come back to afterAuth.
    run("google", () =>
      authClient.signIn.social({
        provider: "google",
        callbackURL: new URL(afterAuth, location.href).href,
      }),
    );
  }

  async function onSubmit(data: SchemaType[typeof type]) {
    await run("email", async () => {
      if (type === "sign-up") {
        const signUpData = data as SchemaType["sign-up"];
        const fullName =
          [signUpData.firstName?.trim(), signUpData.lastName?.trim()]
            .filter(Boolean)
            .join(" ") || "Member";

        toast.add({
          type: "success",
          title: "Account created!",
          description: `Welcome to the family, ${fullName}.`,
        });
      } else {
        const signInData = data as SchemaType["sign-in"];
        toast.add({
          type: "success",
          title: "Signed in!",
          description: `Welcome back, ${signInData.email.trim()}`,
        });
      }

      setPending(null);
    });
  }

  const formLoading = pending !== null || form.formState.isSubmitting;

  return (
    <form
      id={`auth-form-${type}`}
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-1.5">
        <Eyebrow lineClass="bg-primary" label={copy.eyebrow} />
        <h2 className="mt-2 font-serif text-3xl leading-[1.05] font-extrabold tracking-[-0.06em]">
          {copy.title}
        </h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {copy.description}
        </p>
      </div>

      <Button
        type="button"
        variant="dark"
        size="lg"
        onClick={google}
        disabled={formLoading}
        isLoading={pending === "google"}
        loadingTxt="Redirecting.."
        className="text-[13px]"
      >
        <FcGoogle className="size-4.5" />
        <span>Continue with Google</span>
      </Button>

      <div className="flex items-center gap-4">
        <Separator orientation="horizontal" className="flex-1" />
        <span className="text-muted-foreground text-xs">or use your email</span>
        <Separator orientation="horizontal" className="flex-1" />
      </div>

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
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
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
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
        )}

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
                  disabled={formLoading}
                />
              </InputGroup>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <InputGroup className="bg-card">
                <InputGroupAddon>
                  <AiOutlineLock />
                </InputGroupAddon>
                <InputGroupInput
                  {...field}
                  id={`auth-password-${type}`}
                  type={showPassword ? "text" : "password"}
                  aria-invalid={fieldState.invalid}
                  placeholder={
                    type === "sign-up"
                      ? "At least 8 characters"
                      : "Your password"
                  }
                  disabled={formLoading}
                  autoComplete={
                    type === "sign-up" ? "new-password" : "current-password"
                  }
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    type="button"
                    disabled={formLoading}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <ImEye /> : <ImEyeBlocked />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        {error && (
          <div
            role="alert"
            className="border-destructive/30 bg-destructive/10 rounded-lg border p-3"
          >
            <p className="text-destructive text-[13px] font-medium">{error}</p>
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          variant="red"
          disabled={formLoading}
          isLoading={pending === "email" || form.formState.isSubmitting}
          loadingTxt="Please wait.."
          className="w-full text-[13px]"
        >
          {copy.submitLabel}
        </Button>
      </FieldGroup>
    </form>
  );
};
