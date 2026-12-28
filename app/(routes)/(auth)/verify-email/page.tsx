import type { Metadata } from "next";
import React from "react";
import { navItemsData } from "~/constants/navigation";
import { AuthLoading } from "../_components/loading";
import { AuthForm } from "../_components/submit";

const navItem = navItemsData("/verify-email");

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

export default function VerifyEmail() {
  return (
    <React.Suspense fallback={<AuthLoading type="verify-email" />}>
      <AuthForm type="verify-email" />
    </React.Suspense>
  );
}
