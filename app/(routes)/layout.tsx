import React from "react";
import { ThemeProvider } from "~/components/providers/theme";
import { ToggleProvider } from "~/components/providers/toggle";
import { Toaster } from "~/components/shadcn/toast";
import { TooltipProvider } from "~/components/shadcn/tooltip";

export default function RoutesLayout(props: Readonly<LayoutProps<"/">>) {
  return (
    <ThemeProvider>
      <TooltipProvider>
        <ToggleProvider>
          {props.children}

          <Toaster />
        </ToggleProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}
