import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "../_components/submit";
import { navItemsData } from "~/constants/navigation";
import React from "react";

const navItem = navItemsData("/sign-up");

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

export default function SignUp() {
  return (
    <section className="flex flex-col gap-8">
      <React.Suspense>
        <AuthForm type="sign-up" />
      </React.Suspense>

      <p className="border-line text-muted-foreground border-t pt-6 text-sm">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="text-primary font-bold underline underline-offset-2"
        >
          Sign In
        </Link>
      </p>
    </section>
  );
}