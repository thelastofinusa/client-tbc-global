import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { navItemsData } from "~/constants/navigation";
import { safeNext } from "~/lib/utils";
import { AuthForm } from "../_components/submit";

const navItem = navItemsData("/sign-up");

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function SignUpFooter({
  searchParams,
}: {
  searchParams: PageProps<"/sign-up">["searchParams"];
}) {
  const { next } = await searchParams;
  const safe = safeNext(Array.isArray(next) ? next[0] : (next ?? null));
  const href = safe
    ? ({ pathname: "/sign-in", query: { next: safe } } as const)
    : "/sign-in";

  return (
    <p className="border-line text-muted-foreground border-t pt-6 text-xs sm:text-sm">
      Already have an account?{" "}
      <Link
        href={href}
        className="text-primary font-bold underline underline-offset-2"
      >
        Sign In
      </Link>
    </p>
  );
}

export default function SignUp(props: PageProps<"/sign-up">) {
  return (
    <section className="flex flex-col gap-8">
      <React.Suspense fallback={null}>
        <AuthForm type="sign-up" />
      </React.Suspense>

      <React.Suspense
        fallback={
          <p className="border-line text-muted-foreground border-t pt-6 text-xs sm:text-sm">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="text-primary font-bold underline underline-offset-2"
            >
              Sign In
            </Link>
          </p>
        }
      >
        <SignUpFooter searchParams={props.searchParams} />
      </React.Suspense>
    </section>
  );
}
