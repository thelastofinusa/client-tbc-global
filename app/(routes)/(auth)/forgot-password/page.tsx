import Link from "next/link";
import React from "react";
import { AuthForm } from "../_components/submit";
import { safeNext } from "~/lib/utils";
import { navItemsData } from "~/constants/navigation";
import { Metadata } from "next";

const navItem = navItemsData("/forgot-password");

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function ForgotPasswordFooter({
  searchParams,
}: {
  searchParams: PageProps<"/forgot-password">["searchParams"];
}) {
  const { next } = await searchParams;
  const safe = safeNext(Array.isArray(next) ? next[0] : (next ?? null));
  const signInHref = safe
    ? ({ pathname: "/sign-in", query: { next: safe } } as const)
    : "/sign-in";

  return (
    <p className="border-line text-muted-foreground border-t pt-6 text-xs sm:text-sm">
      Back to{" "}
      <Link
        href={signInHref}
        className="text-primary font-bold underline underline-offset-2"
      >
        Sign In
      </Link>{" "}
      if you don’t need a code.
    </p>
  );
}

export default function ForgotPassword(props: PageProps<"/forgot-password">) {
  return (
    <section className="flex flex-col gap-8">
      <React.Suspense fallback={null}>
        <AuthForm type="forgot-password" signInHref="/sign-in" />
      </React.Suspense>

      <React.Suspense
        fallback={
          <p className="border-line text-muted-foreground border-t pt-6 text-xs sm:text-sm">
            Back to{" "}
            <Link
              href="/sign-in"
              className="text-primary font-bold underline underline-offset-2"
            >
              Sign In
            </Link>{" "}
            if you don’t need a code.
          </p>
        }
      >
        <ForgotPasswordFooter searchParams={props.searchParams} />
      </React.Suspense>
    </section>
  );
}
