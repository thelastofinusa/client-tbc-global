"use client";

import { cn } from "cn";
import { ArrowUpRightIcon, LogOutIcon } from "lucide-react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { Suspense } from "react";
import { IoClose, IoMenuSharp } from "react-icons/io5";
import { IconSwap, IconSwapItem } from "~/components/chanhdai/icon-swap";
import { useToggle } from "~/components/providers/toggle";
import { Button } from "~/components/shadcn/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/shadcn/popover";
import { Container } from "~/components/shared/container";
import { LogoComponent } from "~/components/shared/logo";
import { Show } from "~/components/shared/show";
import { navItems } from "~/constants/navigation";
import { signOut } from "~/lib/auth/client";
import { isActivePath } from "~/lib/utils";

const easeOutExpo = [0.22, 1, 0.36, 1] as const;

const panelVariants: Variants = {
  closed: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.16, ease: easeOutExpo },
  },
  open: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: easeOutExpo },
  },
};

const links = navItems.filter((item) => (item.kind ?? "nav") === "nav");

export const Header: React.FC<{ canAccessStudio?: boolean }> = ({
  canAccessStudio = false,
}) => {
  const pathname = usePathname();
  const [desktopSignOutOpen, setDesktopSignOutOpen] = React.useState(false);
  const [mobileSignOutOpen, setMobileSignOutOpen] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);
  const { toggle, isOpen, close } = useToggle("menu");

  React.useEffect(() => {
    if (!isOpen) {
      setMobileSignOutOpen(false);
    }
  }, [isOpen]);

  // Keep the mobile menu keyboard friendly: Escape closes it, focus moves
  // into the sheet when open, and returns to the trigger on close.
  // biome-ignore lint/correctness/useExhaustiveDependencies: close is recreated per render by useToggle
  React.useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    const focusTarget = window.setTimeout(() => {
      document
        .querySelector<HTMLElement>("#mobile-menu a, #mobile-menu button")
        ?.focus();
    }, 0);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(focusTarget);
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut(window.location.href as Route);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <>
      <header className="md:bg-background/90 border-border/60 sticky top-0 left-0 z-50 w-full backdrop-blur-md">
        <Container
          size="lg"
          className="flex h-18 items-center justify-between gap-4 md:h-24"
        >
          {/* Left: Brand + Inline Nav */}
          <div className="flex min-w-0 items-center gap-6">
            <LogoComponent path="/" className="shrink-0" />

            <span
              aria-hidden="true"
              className="bg-border hidden h-5 w-px lg:inline-block"
            />

            <nav
              aria-label="Primary"
              className="hidden items-center gap-1 lg:flex"
            >
              {links.map((item) => {
                const isActive = isActivePath(item.path, pathname);

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={close}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors",
                      isActive
                        ? "bg-muted text-foreground font-semibold"
                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Theme + Auth + Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            {/* <Button type="button" variant="outline" size="icon-sm" aria-label="Toggle theme">
              <SunIcon className="size-4" aria-hidden="true" />
            </Button> */}

            <Suspense>
              <Show when="signed-out">
                <div className="hidden items-center gap-2 md:flex">
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/sign-in" />}
                  >
                    Log in
                  </Button>
                  <Button
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/sign-up" />}
                  >
                    <span>Join the family</span>
                    <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </Show>

              <Show when="signed-in">
                <div className="hidden items-center gap-2 md:flex">
                  {canAccessStudio && (
                    <Button
                      variant="outline"
                      size="sm"
                      nativeButton={false}
                      render={<Link href={"/studio" as Route} />}
                    >
                      Studio
                    </Button>
                  )}
                  <Button
                    variant="dark"
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/dashboard" />}
                  >
                    Dashboard
                  </Button>

                  <Popover
                    open={desktopSignOutOpen}
                    onOpenChange={setDesktopSignOutOpen}
                  >
                    <PopoverTrigger
                      render={
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          aria-label="Sign out"
                        />
                      }
                    >
                      <LogOutIcon className="size-4" aria-hidden="true" />
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-64 space-y-3 p-4">
                      <div className="space-y-1">
                        <p className="text-sm font-semibold">Sign out?</p>
                        <p className="text-muted-foreground text-xs">
                          You will need to sign back in to access your
                          dashboard.
                        </p>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={signingOut}
                          onClick={() => setDesktopSignOutOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          isLoading={signingOut}
                          loadingTxt="Signing out.."
                          className="flex-1"
                          onClick={handleSignOut}
                        >
                          Sign me out
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </Show>
            </Suspense>

            <Button
              variant={isOpen ? "outline" : "dark"}
              size="icon-sm"
              className="lg:hidden"
              onClick={toggle}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
            >
              <IconSwap>
                <IconSwapItem key={isOpen ? "close" : "open"}>
                  {isOpen ? (
                    <IoClose className="size-4" aria-hidden="true" />
                  ) : (
                    <IoMenuSharp className="size-4" aria-hidden="true" />
                  )}
                </IconSwapItem>
              </IconSwap>
            </Button>
          </div>
        </Container>
      </header>

      {/* Mobile Compact Drop-Down Sheet */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close menu backdrop"
              aria-hidden="true"
              tabIndex={-1}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={close}
              className="bg-background/60 fixed inset-0 top-16 z-30 backdrop-blur-xs md:top-[72px] lg:hidden"
            />

            <motion.div
              key="mobile-sheet"
              id="mobile-menu"
              variants={panelVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="bg-background border-border fixed inset-x-0 top-16 z-40 border-b shadow-lg md:top-[72px] lg:hidden"
            >
              <Container size="lg" className="py-5">
                <nav
                  aria-label="Mobile"
                  className="grid grid-cols-1 gap-1.5 sm:grid-cols-2"
                >
                  {links.map((item) => {
                    const isActive = isActivePath(item.path, pathname);

                    return (
                      <Link
                        key={item.path}
                        href={item.path}
                        onClick={close}
                        className={cn(
                          "flex items-center justify-between rounded-lg border px-4 py-3 transition-colors",
                          isActive
                            ? "border-primary/30 bg-primary/5 text-primary"
                            : "border-border/60 bg-card hover:bg-muted/60 text-foreground",
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {item.mobileLabel ?? item.label}
                          </p>
                          <p className="text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase">
                            {item.label}
                          </p>
                        </div>
                        <ArrowUpRightIcon
                          className="size-4 shrink-0 opacity-70"
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}

                  {canAccessStudio && (
                    <Link
                      href={"/studio" as Route}
                      onClick={close}
                      className="border-border/60 bg-card hover:bg-muted/60 text-foreground flex items-center justify-between rounded-lg border px-4 py-3 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          Content Studio
                        </p>
                        <p className="text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase">
                          Sanity Studio
                        </p>
                      </div>
                      <ArrowUpRightIcon
                        className="size-4 shrink-0 opacity-70"
                        aria-hidden="true"
                      />
                    </Link>
                  )}
                </nav>

                <div className="border-border mt-5 border-t pt-4">
                  <Suspense>
                    <Show when="signed-out">
                      <div className="flex items-center gap-2.5">
                        <Button
                          size="lg"
                          nativeButton={false}
                          render={<Link href="/sign-up" />}
                          onClick={close}
                          className="flex-1"
                        >
                          <span>Join the family</span>
                          <ArrowUpRightIcon
                            className="size-4"
                            aria-hidden="true"
                          />
                        </Button>
                        <Button
                          variant="outline"
                          size="lg"
                          nativeButton={false}
                          render={<Link href="/sign-in" />}
                          onClick={close}
                        >
                          Log in
                        </Button>
                      </div>
                    </Show>

                    <Show when="signed-in">
                      <div className="flex items-center gap-2.5">
                        <Button
                          size="lg"
                          nativeButton={false}
                          render={<Link href="/dashboard" />}
                          onClick={close}
                          className="flex-1"
                        >
                          Go to Dashboard
                        </Button>
                        <Popover
                          open={mobileSignOutOpen}
                          onOpenChange={setMobileSignOutOpen}
                        >
                          <PopoverTrigger
                            render={
                              <Button
                                type="button"
                                variant="outline"
                                size="lg"
                              />
                            }
                          >
                            <LogOutIcon className="size-4" aria-hidden="true" />
                            <span>Sign out</span>
                          </PopoverTrigger>
                          <PopoverContent
                            align="end"
                            side="top"
                            className="w-64 space-y-3 p-4"
                          >
                            <div className="space-y-1">
                              <p className="text-sm font-semibold">Sign out?</p>
                              <p className="text-muted-foreground text-xs">
                                You will need to sign back in to access your
                                dashboard.
                              </p>
                            </div>

                            <div className="flex items-center justify-end gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={signingOut}
                                onClick={() => setMobileSignOutOpen(false)}
                              >
                                Cancel
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                isLoading={signingOut}
                                loadingTxt="Signing out.."
                                className="flex-1"
                                onClick={handleSignOut}
                              >
                                Sign me out
                              </Button>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                    </Show>
                  </Suspense>
                </div>
              </Container>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
