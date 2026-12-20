import { siteConfig } from "~/config/site.config";
import { getInitials } from "~/lib/utils";
import type { SchemaKey } from "~/lib/validators";

export type FooterLinkConfig = {
  prefix: string;
  linkLabel: string;
  href: "/sign-in" | "/sign-up" | "/forgot-password" | "/verify-email";
  suffix?: string;
};

type AuthCopy = {
  eyebrow: string;
  title: string;
  description: string;
  submitLabel: string;
  loadingLabel: string;
  resetSubmitLabel?: string;
  resetLoadingLabel?: string;
  footer: {
    primary: FooterLinkConfig;
    secondary?: FooterLinkConfig;
  };
};

export const copyByType: Record<SchemaKey, AuthCopy> = {
  "sign-up": {
    eyebrow: "New Member",
    title: "Welcome Home",
    description: "Create an account to stay connected with the family.",
    submitLabel: "Join the Family",
    loadingLabel: "Welcoming you in..",
    footer: {
      primary: {
        prefix: "Already part of the family?",
        linkLabel: "Sign In",
        href: "/sign-in",
      },
    },
  },
  "sign-in": {
    eyebrow: "Member Portal",
    title: "Welcome Back",
    description: "Sign in to access your profile and check in.",
    submitLabel: "Enter the Portal",
    loadingLabel: "Signing you in..",
    footer: {
      primary: {
        prefix: `New to ${getInitials(siteConfig.title)}?`,
        linkLabel: "Join the Family",
        href: "/sign-up",
      },
    },
  },
  "forgot-password": {
    eyebrow: "Account Recovery",
    title: "Need a fresh start?",
    description: "Enter your email for a one-time reset code.",
    submitLabel: "Send Recovery Code",
    loadingLabel: "Sending code..",
    resetSubmitLabel: "Update Password",
    resetLoadingLabel: "Updating password..",
    footer: {
      primary: {
        prefix: "Remembered your password?",
        linkLabel: "Back to Sign In",
        href: "/sign-in",
      },
    },
  },
  "verify-email": {
    eyebrow: "Confirm Your Email",
    title: "Almost Home",
    description: "Enter the code we sent to confirm your email.",
    submitLabel: "Confirm & Continue",
    loadingLabel: "Confirming..",
    footer: {
      primary: {
        prefix: "Already confirmed?",
        linkLabel: "Sign In",
        href: "/sign-in",
      },
      secondary: {
        prefix: "First time here?",
        linkLabel: "Join the Family",
        href: "/sign-up",
      },
    },
  },
};
