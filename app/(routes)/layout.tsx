import { Suspense } from "react";
import { ThemeProvider } from "~/components/providers/theme";
import { ToggleProvider } from "~/components/providers/toggle";
import { Toaster } from "~/components/shadcn/toast";
import { TooltipProvider } from "~/components/shadcn/tooltip";
import { VerifyEmailDialog } from "~/components/shared/verify-email";

export default function RoutesLayout(props: Readonly<LayoutProps<"/">>) {
  return (
    <ThemeProvider>
      <TooltipProvider>
        <ToggleProvider>
          {props.children}
          <Toaster />
          <Suspense fallback={null}>
            <VerifyEmailDialog />
          </Suspense>
        </ToggleProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}
