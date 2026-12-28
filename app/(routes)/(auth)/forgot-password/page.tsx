import type { Metadata } from "next";
import React from "react";
import { navItemsData } from "~/constants/navigation";
import { AuthLoading } from "../_components/loading";
import { AuthForm } from "../_components/submit";

const navItem = navItemsData("/forgot-password");

export const metadata: Metadata = {
  title: navItem?.label,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

export default function ForgotPassword() {
  return (
    <React.Suspense fallback={<AuthLoading type="forgot-password" />}>
      <AuthForm type="forgot-password" />
    </React.Suspense>
  );
}
