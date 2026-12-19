import React from "react";
import { ThemeProvider } from "~/components/providers/theme";
import { ToggleProvider } from "~/components/providers/toggle";
import { TooltipProvider } from "~/components/shadcn/tooltip";

export default function RoutesLayout(props: Readonly<LayoutProps<"/">>) {
  return (
    <ThemeProvider>
      <TooltipProvider>
        <ToggleProvider>{props.children}</ToggleProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}
