import type { Route } from "next";
import { siteConfig } from "~/config/site.config";
import { getInitials } from "~/lib/utils";

export type NavItemType = {
  label: string;
  mobileLabel?: string;
  path: Route;
  kind: "nav" | "footer" | "auth" | "login" | "join";
  description?: string;
  alternates?: {
    canonical?: string;
  };
};

export const navItems: NavItemType[] = [
  {
    label: "Home",
    mobileLabel: "Sanctuary",
    path: "/",
    kind: "nav",
    description:
      "Welcome to The Burning Church Global — a family built on Christ, the Word, prayer, fellowship, and purposeful service.",
    alternates: { canonical: "/" },
  },
  {
    label: "About Us",
    mobileLabel: "Our Story",
    path: "/about",
    kind: "nav",
    description:
      "Discover our vision, house culture, and seven core pillars — Christ-centeredness, the Word, prayer, fellowship, commitment, service, and growth.",
    alternates: { canonical: "/about" },
  },
  {
    label: "Projects",
    mobileLabel: "Missions & Builds",
    path: "/projects",
    kind: "nav",
    description:
      "Explore ongoing kingdom initiatives, community outreach, and building projects across The Burning Church Global.",
    alternates: { canonical: "/projects" },
  },
  {
    label: "Services & Events",
    mobileLabel: "Gatherings & Visit",
    path: "/services",
    kind: "nav",
    description:
      "Our weekly services and the expressions through which the house lives out its culture.",
    alternates: { canonical: "/services" },
  },
  {
    label: "Partner",
    mobileLabel: "Kingdom Partners",
    path: "/partner",
    kind: "nav",
    description:
      "Partner with The Burning Church Global through prayer, service, and giving to advance kingdom missions and projects.",
    alternates: { canonical: "/partner" },
  },
  {
    label: "Login",
    path: "/sign-in",
    kind: "login",
    description: "Sign in to your The Burning Church Global member account.",
    alternates: { canonical: "/sign-in" },
  },
  {
    label: "Join the family",
    path: "/sign-up",
    kind: "join",
    description: "Register as a member of The Burning Church Global.",
    alternates: { canonical: "/sign-up" },
  },
  {
    label: "Forgot password",
    path: "/forgot-password",
    kind: "auth",
    description:
      "Request a one-time reset code to recover your The Burning Church Global account.",
    alternates: { canonical: "/forgot-password" },
  },
  {
    label: "Verify Email",
    path: "/verify-email",
    kind: "auth",
    description: `Verify your ${getInitials(siteConfig.title)} account email with a one-time code.`,
    alternates: { canonical: "/verify-email" },
  },
  {
    label: "Install App",
    mobileLabel: "Get App",
    path: "/install",
    kind: "footer",
    description:
      "Install the PWA on iPhone, Android, or desktop for offline access.",
    alternates: { canonical: "/install" },
  },
];

export const navItemsData = (pathname: Route) =>
  navItems.find((item) => item.path === pathname);
