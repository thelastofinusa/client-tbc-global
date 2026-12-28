import type { Metadata } from "next";
import React from "react";
import { navItemsData } from "~/constants/navigation";
import { AuthLoading } from "../_components/loading";
import { AuthForm } from "../_components/submit";

const navItem = navItemsData("/sign-up");

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

export default function SignUp() {
  return (
    <React.Suspense fallback={<AuthLoading type="sign-up" />}>
      <AuthForm type="sign-up" />
    </React.Suspense>
  );
}
