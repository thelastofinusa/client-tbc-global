"use client";

import { Analytics } from "@vercel/analytics/react";
import { usePathname } from "next/navigation";
import NextJsToploader from "nextjs-toploader";
import type React from "react";
import { Suspense } from "react";
import Blaze from "~/components/canvasui/blaze";
import { ThemeProvider } from "~/components/providers/theme";
import { ToggleProvider } from "~/components/providers/toggle";
import { PwaPullToRefresh } from "~/components/pwa/pwa-pull-to-refresh";
import { PwaRegister } from "~/components/pwa/pwa-register";
import { PwaUpdateBanner } from "~/components/pwa/pwa-update-banner";
import { Toaster } from "~/components/shadcn/toast";
import { TooltipProvider } from "~/components/shadcn/tooltip";
import { VerifyEmailDialog } from "~/components/shared/verify-email";
import { useFlameColors } from "~/hooks/use-flame-colors";

export default function RoutesLayoutClient(props: {
  children: React.ReactNode;
}) {
  const flameColors = useFlameColors();
  const pathname = usePathname();

  return (
    <ThemeProvider>
      <TooltipProvider>
        <ToggleProvider>
          {props.children}

          <Toaster position="top-center" />
          <NextJsToploader color="var(--primary)" showSpinner={false} />
          <Suspense fallback={null}>
            <PwaRegister />
            <PwaUpdateBanner />
            <PwaPullToRefresh />
            <VerifyEmailDialog />
            {!pathname.includes("/dashboard") && (
              <Blaze
                fixed
                height={0.45}
                className="hidden dark:block"
                colors={flameColors}
              />
            )}
          </Suspense>
          {process.env.NODE_ENV === "production" && <Analytics />}
        </ToggleProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}
