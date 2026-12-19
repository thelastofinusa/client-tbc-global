import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "~/config/site.config";
import { navItemsData } from "~/constants/navigation";
import { getInitials } from "~/lib/utils";
import { AuthForm } from "../_components/submit";
import React from "react";

const navItem = navItemsData("/sign-in");

export const metadata: Metadata = {
  title: navItem?.mobileLabel,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

export default function SignIn() {
  return (
    <section className="flex flex-col gap-8">
      <React.Suspense>
        <AuthForm type="sign-in" />
      </React.Suspense>

      <p className="border-line text-muted-foreground border-t pt-6 text-sm">
        New to {getInitials(siteConfig.title)} Family?{" "}
        <Link
          href="/sign-up"
          className="text-primary font-bold underline underline-offset-2"
        >
          Sign Up
        </Link>
      </p>
    </section>
  );
}
