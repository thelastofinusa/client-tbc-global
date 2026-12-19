import { Suspense } from "react";
import { ToggleProvider } from "~/components/providers/toggle";
import { Toaster } from "~/components/shadcn/toast";
import { TooltipProvider } from "~/components/shadcn/tooltip";
import { VerifyEmailDialog } from "~/components/shared/verify-email";

export default function RoutesLayout(props: Readonly<LayoutProps<"/">>) {
  return (
    <TooltipProvider>
      <ToggleProvider>
        {props.children}
        <Toaster />
        <Suspense fallback={null}>
          <VerifyEmailDialog />
        </Suspense>
      </ToggleProvider>
    </TooltipProvider>
  );
}
