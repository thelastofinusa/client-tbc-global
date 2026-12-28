"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { MenuIcon } from "lucide-react";
import * as React from "react";
import { useIsMobile } from "~/hooks/use-mobile";
import { Button } from "./button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./sheet";

const SIDEBAR_WIDTH_MOBILE = "16rem";

type TopbarContextProps = {
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleMenu: () => void;
};

const TopbarContext = React.createContext<TopbarContextProps | null>(null);

function useTopbar() {
  const ctx = React.useContext(TopbarContext);
  if (!ctx) {
    throw new Error("useTopbar must be used within a TopbarProvider.");
  }
  return ctx;
}

function TopbarProvider({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const isMobile = useIsMobile();
  const [openMobile, setOpenMobile] = React.useState(false);

  const toggleMenu = React.useCallback(() => {
    setOpenMobile((prev) => !prev);
  }, []);

  const value = React.useMemo<TopbarContextProps>(
    () => ({ isMobile, openMobile, setOpenMobile, toggleMenu }),
    [isMobile, openMobile, toggleMenu],
  );

  return (
    <TopbarContext.Provider value={value}>
      <div
        data-slot="topbar-wrapper"
        className={cn(
          "bg-background flex min-h-dvh w-full flex-col",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </TopbarContext.Provider>
  );
}

/** Sticky documentation-style top shell (Brand + Utils on row 1, Nav tabs on row 2) */
function Topbar({
  className,
  children,
  ...props
}: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="topbar"
      className={cn(
        "bg-background/90 border-border sticky top-0 z-40 w-full border-b backdrop-blur-md",
        className,
      )}
      {...props}
    >
      {children}
    </header>
  );
}

function TopbarMainRow({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="topbar-main-row"
      className={cn(
        "flex h-14 items-center justify-between gap-4",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/** Horizontal scrollable docs-style tab strip (desktop) */
function TopbarNavRow({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="topbar-nav-row"
      className={cn(
        "border-border/60 no-scrollbar hidden h-11 items-center gap-1 overflow-x-auto border-t md:flex",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

function TopbarTrigger({
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { toggleMenu } = useTopbar();

  return (
    <Button
      data-slot="topbar-trigger"
      variant="outline"
      size="icon-sm"
      className={cn("md:hidden", className)}
      onClick={(event) => {
        onClick?.(event);
        toggleMenu();
      }}
      {...props}
    >
      <MenuIcon className="size-4" aria-hidden="true" />
      <span className="sr-only">Toggle navigation</span>
    </Button>
  );
}

function TopbarMobileSheet({
  children,
  side = "left",
}: {
  children: React.ReactNode;
  side?: "left" | "right";
}) {
  const { isMobile, openMobile, setOpenMobile } = useTopbar();

  if (!isMobile) return null;

  return (
    <Sheet open={openMobile} onOpenChange={setOpenMobile}>
      <SheetContent
        side={side}
        className="bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0 [&>button]:hidden"
        style={{ "--sidebar-width": SIDEBAR_WIDTH_MOBILE } as React.CSSProperties}
      >
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation</SheetTitle>
          <SheetDescription>Dashboard navigation menu.</SheetDescription>
        </SheetHeader>
        <div className="flex h-full flex-col">{children}</div>
      </SheetContent>
    </Sheet>
  );
}

const topbarNavLinkVariants = cva(
  "relative inline-flex h-full shrink-0 items-center gap-2 px-3 text-[13px] font-medium whitespace-nowrap transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-ring [&>svg]:size-3.5 [&>svg]:shrink-0",
  {
    variants: {
      active: {
        true: "text-foreground font-semibold after:bg-primary after:absolute after:inset-x-2 after:bottom-0 after:h-0.5",
        false: "text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);

function TopbarNavLink({
  render,
  isActive = false,
  className,
  ...props
}: useRender.ComponentProps<"a"> &
  React.ComponentProps<"a"> & {
    isActive?: boolean;
  } & VariantProps<typeof topbarNavLinkVariants>) {
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn(topbarNavLinkVariants({ active: isActive }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "topbar-nav-link",
      active: isActive,
    },
  });
}

function TopbarContent({
  className,
  ...props
}: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="topbar-content"
      className={cn("flex flex-1 flex-col py-6", className)}
      {...props}
    />
  );
}

export {
  Topbar,
  TopbarContent,
  TopbarMainRow,
  TopbarMobileSheet,
  TopbarNavLink,
  TopbarNavRow,
  TopbarProvider,
  TopbarTrigger,
  useTopbar,
};
