"use client";

import { cn } from "cn";
import { ArrowUpRightIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { Suspense } from "react";
import {
  FaFacebookF,
  FaInstagram,
  FaTiktok,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { Button } from "~/components/shadcn/button";
import { Separator } from "~/components/shadcn/separator";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import { LogoComponent } from "~/components/shared/logo";
import { MapEmbed } from "~/components/shared/map";
import { Show } from "~/components/shared/show";
import { siteConfig } from "~/config/site.config";
import { type NavItemType, navItems } from "~/constants/navigation";
import { isActivePath } from "~/lib/utils";
import type { SocialItem } from "~/sanity/queries/socials.query";

type FooterLinkItem = Omit<NavItemType, "path" | "label"> & {
  label: string;
  href: Route;
};

type FooterSection = {
  title: string;
  items: FooterLinkItem[];
  showArrow?: boolean;
};

const SOCIAL_ICONS = {
  instagram: FaInstagram,
  facebook: FaFacebookF,
  youtube: FaYoutube,
  x: FaXTwitter,
  twitter: FaXTwitter,
  tiktok: FaTiktok,
} as const;

const fallbackSocialLinks = [
  {
    _id: "ig",
    platform: "Instagram",
    slug: "instagram",
    url: "https://instagram.com",
  },
  {
    _id: "fb",
    platform: "Facebook",
    slug: "facebook",
    url: "https://facebook.com",
  },
  {
    _id: "yt",
    platform: "YouTube",
    slug: "youtube",
    url: "https://youtube.com",
  },
  { _id: "x", platform: "X", slug: "x", url: "https://x.com" },
  { _id: "tt", platform: "TikTok", slug: "tiktok", url: "https://tiktok.com" },
];

const communityLabels: Partial<Record<NavItemType["path"], string>> = {
  "/sign-up": "Join the Family",
  "/sign-in": "Member Login",
};

const communityOrder: NavItemType["path"][] = ["/sign-up", "/sign-in"];

const footerSections: FooterSection[] = [
  {
    title: "Explore",
    items: navItems
      .filter(
        (item) => (item.kind ?? "nav") === "nav" || item.kind === "footer",
      )
      .map(({ path, label, mobileLabel, kind }) => ({
        href: path,
        label,
        mobileLabel,
        kind,
      })),
  },
  {
    title: "Community",
    items: navItems
      .filter((item) => item.kind === "login" || item.kind === "join")
      .sort(
        (a, b) =>
          communityOrder.indexOf(a.path) - communityOrder.indexOf(b.path),
      )
      .map(({ path, label, mobileLabel, kind }) => ({
        href: path,
        label: communityLabels[path] ?? label,
        mobileLabel,
        kind,
      })),
    showArrow: true,
  },
];

export const Footer: React.FC<{
  canAccessStudio?: boolean;
  socials?: SocialItem[];
}> = ({ canAccessStudio = false, socials }) => {
  const pathname = usePathname();
  const [year, setYear] = React.useState<number>(2026);

  React.useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const socialLinks =
    socials && socials.length > 0 ? socials : fallbackSocialLinks;

  return (
    <footer className="bg-card relative overflow-hidden border-t">
      <Container className="pt-14 pb-8 md:pt-20 md:pb-10">
        <div className="flex flex-col justify-between gap-8 border-b pb-12 md:flex-row md:items-end md:pb-14">
          <div>
            <Eyebrow
              label="Your story has a place here"
              className="text-primary"
            />
            <h2 className="mt-4 font-serif text-[clamp(48px,8vw,78px)] leading-[0.85] font-extrabold tracking-[-0.075em]">
              Come as you are.
              <br />
              <span className="text-primary">Leave on fire.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/services" />}
              className="flex-1 sm:flex-none"
            >
              <span>Plan your visit</span>
            </Button>
            <Button nativeButton={false} render={<Link href="/sign-up" />}>
              <span>Join the family</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:py-14 lg:grid-cols-12 lg:gap-x-8">
          <div className="col-span-2 flex flex-col gap-4 lg:col-span-4">
            <div className="lg:h-10">
              <LogoComponent path="/" className="inline-flex" />
            </div>
            <p className="text-muted-foreground mb-4 max-w-sm text-sm leading-[1.75]">
              A generation set on fire. Join Burning Church Global Ministries in
              Kudenda, Kaduna — Aligned with Christ and reflecting him
              everywhere.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {socialLinks.map((item) => {
                const key = (
                  item.slug ?? item.platform
                ).toLowerCase() as keyof typeof SOCIAL_ICONS;
                const Icon = SOCIAL_ICONS[key] ?? ArrowUpRightIcon;

                return (
                  <a
                    key={item._id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.platform}
                    className="border-border bg-card text-muted-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-ring inline-flex size-9 items-center justify-center rounded-full border transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {footerSections.map((section) => (
            <div
              key={section.title}
              className="flex flex-col gap-4 lg:col-span-2"
            >
              <div className="flex items-end lg:h-10">
                <Eyebrow label={section.title} className="text-primary" />
              </div>

              <ul className="flex flex-col gap-2.5">
                {section.items.map((item) => {
                  const isActive = isActivePath(item.href, pathname);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "text-foreground/75 hover:text-foreground inline-flex items-center gap-2 text-[13px] transition-colors sm:text-sm",
                          isActive && "text-primary",
                        )}
                      >
                        {item.mobileLabel ? (
                          <>
                            <span className="sm:hidden">
                              {item.mobileLabel}
                            </span>
                            <span className="hidden sm:inline">
                              {item.label}
                            </span>
                          </>
                        ) : (
                          <span>{item.label}</span>
                        )}
                        {section.showArrow && (
                          <ArrowUpRightIcon className="size-4" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <div className="col-span-2 flex flex-col gap-4 lg:col-span-4">
            <div className="flex items-end lg:h-10">
              <Eyebrow label="Where to find us" className="text-primary" />
            </div>

            <MapEmbed
              shouldLoad
              panelClassName="aspect-video"
              footer={
                <>
                  <span>Map · Kudenda, Kaduna</span>
                  <a
                    href={siteConfig.map.direction}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary inline-flex items-center gap-1 transition-opacity hover:opacity-80"
                  >
                    <span>Get directions</span>
                    <ArrowUpRightIcon size={12} aria-hidden="true" />
                  </a>
                </>
              }
            />
          </div>
        </div>

        <div className="border-t pt-8">
          <div className="text-muted-foreground flex flex-col justify-between gap-3 text-xs sm:flex-row sm:items-center">
            <p className="flex flex-col gap-1">
              <span>
                © {year} {siteConfig.title}
              </span>
              <span className="text-foreground">
                All Rights Reserved - Designed and Developed by{" "}
                <a
                  target="_blank"
                  href="http://thelastofinusa.vercel.app"
                  rel="noopener"
                  className="hover:text-primary underline"
                >
                  Osilama
                </a>
              </span>
            </p>

            <div className="flex items-center gap-5">
              <Suspense>
                <Show when="signed-out">
                  <Link
                    href="/sign-in"
                    className="hover:text-primary transition-colors"
                  >
                    Member Sign In
                  </Link>
                </Show>
                <Show when="signed-in">
                  <Link
                    href="/dashboard"
                    className="hover:text-primary transition-colors"
                  >
                    Member Portal
                  </Link>
                  {canAccessStudio && (
                    <>
                      <Separator
                        orientation="vertical"
                        className="my-auto h-3 w-px"
                      />
                      <Link
                        href={"/studio" as Route}
                        className="hover:text-primary transition-colors"
                      >
                        Studio
                      </Link>
                    </>
                  )}
                </Show>
              </Suspense>
              <Separator orientation="vertical" className="my-auto h-3 w-px" />
              <Link
                href="/services"
                className="hover:text-primary transition-colors"
              >
                Plan a Visit
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
};
