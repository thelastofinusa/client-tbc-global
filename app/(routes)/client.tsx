"use client";

import { Analytics } from "@vercel/analytics/react";
import dynamic from "next/dynamic";
import NextJsToploader from "nextjs-toploader";
import React, { Suspense } from "react";
import { ToggleProvider } from "~/components/providers/toggle";
import { Toaster } from "~/components/shadcn/toast";
import { TooltipProvider } from "~/components/shadcn/tooltip";
import { PwaPullToRefresh } from "~/components/shared/pwa-pull-to-refresh";
import { PwaRegister } from "~/components/shared/pwa-register";
import { PwaUpdateBanner } from "~/components/shared/pwa-update-banner";
import { VerifyEmailDialog } from "~/components/shared/verify-email";

const LenisSmoothScroll = dynamic(
  () => import("../../components/providers/lenis").then((mod) => mod.LenisSmoothScroll),
  {
    ssr: false,
    loading: () => null,
  },
);

export default function RoutesLayoutClient(props: { children: React.ReactNode }) {
  return (
    <TooltipProvider>
      <ToggleProvider>
        {props.children}
        <Toaster />
        <NextJsToploader color="var(--primary)" showSpinner={false} />
        <PwaRegister />
        <PwaUpdateBanner />
        <PwaPullToRefresh />
        <Suspense fallback={null}>
          <VerifyEmailDialog />
        </Suspense>
        {process.env.NODE_ENV === "production" && (
          <React.Fragment>
            <LenisSmoothScroll />
            <Analytics />
          </React.Fragment>
        )}
      </ToggleProvider>
    </TooltipProvider>
  );
}
