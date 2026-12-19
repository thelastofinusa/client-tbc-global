import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { siteConfig } from "~/config/site.config";
import { navItemsData } from "~/constants/navigation";
import { getInitials, safeNext } from "~/lib/utils";
import { AuthForm } from "../_components/submit";

const navItem = navItemsData("/sign-in");

export const metadata: Metadata = {
  title: navItem?.mobileLabel,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function SignInFooter({
  searchParams,
}: {
  searchParams: PageProps<"/sign-in">["searchParams"];
}) {
  const { next } = await searchParams;
  const safe = safeNext(Array.isArray(next) ? next[0] : (next ?? null));
  const href = safe
    ? ({ pathname: "/sign-up", query: { next: safe } } as const)
    : "/sign-up";

  return (
    <p className="border-line text-muted-foreground border-t pt-6 text-xs sm:text-sm">
      New to {getInitials(siteConfig.title)} Family?{" "}
      <Link
        href={href}
        className="text-primary font-bold underline underline-offset-2"
      >
        Sign Up
      </Link>
    </p>
  );
}

export default function SignIn(props: PageProps<"/sign-in">) {
  return (
    <section className="flex flex-col gap-8">
      <React.Suspense fallback={null}>
        <AuthForm type="sign-in" />
      </React.Suspense>

      <React.Suspense
        fallback={
          <p className="border-line text-muted-foreground border-t pt-6 text-xs sm:text-sm">
            New to {getInitials(siteConfig.title)} Family?{" "}
            <Link
              href="/sign-up"
              className="text-primary font-bold underline underline-offset-2"
            >
              Sign Up
            </Link>
          </p>
        }
      >
        <SignInFooter searchParams={props.searchParams} />
      </React.Suspense>
    </section>
  );
}
