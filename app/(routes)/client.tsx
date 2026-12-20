"use client";

import { Analytics } from "@vercel/analytics/react";
import dynamic from "next/dynamic";
import NextJsToploader from "nextjs-toploader";
import React, { Suspense } from "react";
import { ToggleProvider } from "~/components/providers/toggle";
import { Toaster } from "~/components/shadcn/toast";
import { TooltipProvider } from "~/components/shadcn/tooltip";
import { InstallAppFab } from "~/components/shared/install-app-fab";
import { PwaRegister } from "~/components/shared/pwa-register";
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
        <Suspense fallback={null}>
          <VerifyEmailDialog />
          <InstallAppFab />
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
