import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { navItemsData } from "~/constants/navigation";
import { safeNext } from "~/lib/utils";
import { AuthForm } from "../_components/submit";

const verifyNav = navItemsData("/verify-email");

export const metadata: Metadata = {
  title: verifyNav?.mobileLabel,
  description: verifyNav?.description,
  alternates: verifyNav?.alternates,
};

async function VerifyEmailFooter({
  searchParams,
}: {
  searchParams: PageProps<"/verify-email">["searchParams"];
}) {
  const { next } = await searchParams;
  const safe = safeNext(Array.isArray(next) ? next[0] : (next ?? null));
  const signUpHref = safe ? ({ pathname: "/sign-up", query: { next: safe } } as const) : "/sign-up";
  const signInHref = safe ? ({ pathname: "/sign-in", query: { next: safe } } as const) : "/sign-in";

  return (
    <div className="border-line text-muted-foreground flex flex-wrap items-center justify-between gap-2 border-t pt-6 text-xs sm:text-sm">
      <p>
        Already verified?{" "}
        <Link href={signInHref} className="text-primary font-bold underline underline-offset-2">
          Sign In
        </Link>
      </p>
      <p>
        Need an account?{" "}
        <Link
          href={signUpHref}
          className="text-foreground font-semibold underline underline-offset-2"
        >
          Sign Up
        </Link>
      </p>
    </div>
  );
}

export default function VerifyEmail(props: PageProps<"/verify-email">) {
  return (
    <section className="flex flex-col gap-8">
      <React.Suspense fallback={null}>
        <AuthForm type="verify-email" />
      </React.Suspense>

      <React.Suspense
        fallback={
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-6">
            <p className="text-muted-foreground text-xs">
              Already verified?{" "}
              <Link href="/sign-in" className="text-primary font-bold underline underline-offset-2">
                Sign In
              </Link>
            </p>
            <p className="text-muted-foreground text-xs">
              Need an account?{" "}
              <Link
                href="/sign-up"
                className="text-foreground font-semibold underline underline-offset-2"
              >
                Sign Up
              </Link>
            </p>
          </div>
        }
      >
        <VerifyEmailFooter searchParams={props.searchParams} />
      </React.Suspense>
    </section>
  );
}
