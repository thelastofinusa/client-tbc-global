"use client";

import { cn } from "cn";
import { ChevronRightIcon, LogOutIcon } from "lucide-react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { Suspense } from "react";
import { IoClose, IoMenuSharp } from "react-icons/io5";
import { IconSwap, IconSwapItem } from "~/components/chanhdai/icon-swap";
import { useToggle } from "~/components/providers/toggle";
import { Button } from "~/components/shadcn/button";
import { Popover, PopoverContent, PopoverTrigger } from "~/components/shadcn/popover";
import { Container } from "~/components/shared/container";
import { LogoComponent } from "~/components/shared/logo";
import { Show } from "~/components/shared/show";
import { navItems } from "~/constants/navigation";
import { signOut } from "~/lib/auth/client";
import { isActivePath } from "~/lib/utils";

const easeOutExpo = [0.22, 1, 0.36, 1] as const;

const sheetVariants: Variants = {
  closed: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.16, ease: easeOutExpo, when: "afterChildren" },
  },
  open: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.24,
      ease: easeOutExpo,
      when: "beforeChildren",
      staggerChildren: 0.04,
      delayChildren: 0.03,
    },
  },
};

const itemVariants: Variants = {
  closed: { opacity: 0, y: -6 },
  open: { opacity: 1, y: 0, transition: { duration: 0.2, ease: easeOutExpo } },
};

const links = navItems.filter((item) => (item.kind ?? "nav") === "nav");

type HeaderProps = {
  canAccessStudio?: boolean;
};

export const Header: React.FC<HeaderProps> = ({ canAccessStudio = false }) => {
  const pathname = usePathname();
  const [desktopSignOutOpen, setDesktopSignOutOpen] = React.useState<boolean>(false);
  const [mobileSignOutOpen, setMobileSignOutOpen] = React.useState<boolean>(false);
  const [signingOut, setSigningOut] = React.useState<boolean>(false);
  const { toggle, isOpen, close } = useToggle("menu");

  React.useEffect(() => {
    if (!isOpen) {
      setMobileSignOutOpen(false);
    }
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
      <header
        className={cn(
          "bg-background/90 sticky top-0 left-0 z-50 h-18 w-full backdrop-blur-md transition-colors md:h-24",
          isOpen && "bg-background",
        )}
      >
        <Container className="size-full" size="lg">
          <div className="flex size-full items-center justify-between gap-6">
            {/* Brand */}
            <div className="flex shrink-0 items-center lg:w-56">
              <LogoComponent path="/" />
            </div>

            {/* Desktop Nav */}
            <nav
              aria-label="Primary"
              className="hidden h-full flex-1 items-center justify-center gap-1 lg:flex"
            >
              {links.map((item) => {
                const isActive = isActivePath(item.path, pathname);

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={close}
                    className={cn(
                      "relative flex h-max items-center px-3 py-2 text-[13px] font-medium transition-colors",
                      isActive
                        ? "text-primary font-semibold"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-indicator"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="bg-primary absolute inset-x-4.5 bottom-0 h-0.5"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Actions */}
            <div className="flex shrink-0 items-center justify-end gap-3 lg:w-56">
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
                      variant="red"
                      size="sm"
                      nativeButton={false}
                      render={<Link href="/sign-up" />}
                    >
                      <span>Join the family</span>
                    </Button>
                  </div>
                </Show>

                <Show when="signed-in">
                  <Button
                    variant="dark"
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/u/dashboard" />}
                    className="hidden md:inline-flex"
                  >
                    Dashboard
                  </Button>
                  <Popover open={desktopSignOutOpen} onOpenChange={setDesktopSignOutOpen}>
                    <PopoverTrigger
                      render={
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          className="hidden size-9 md:inline-flex"
                        />
                      }
                    >
                      <LogOutIcon className="size-4" />
                      <span className="sr-only">Sign out</span>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-64 space-y-3 p-4">
                      <div className="space-y-1">
                        <p className="text-sm font-semibold">Sign out?</p>
                        <p className="text-muted-foreground text-xs">
                          You will need to sign back in to access your dashboard.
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
                          variant="red"
                          size="sm"
                          isLoading={signingOut}
                          loadingTxt="Signing out.."
                          className="flex-1"
                          onClick={handleSignOut}
                        >
                          Sign me Out
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                </Show>
              </Suspense>

              <Button
                variant={isOpen ? "outline" : "dark"}
                size="icon"
                className="size-9 rounded-md lg:hidden"
                onClick={toggle}
                aria-label={isOpen ? "Close menu" : "Open menu"}
                aria-expanded={isOpen}
              >
                <IconSwap>
                  <IconSwapItem key={isOpen ? "close" : "open"}>
                    {isOpen ? <IoClose aria-hidden="true" /> : <IoMenuSharp aria-hidden="true" />}
                  </IconSwapItem>
                </IconSwap>
              </Button>
            </div>
          </div>
        </Container>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="mobile-nav"
            variants={sheetVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="bg-background fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto sm:top-18 md:top-24 lg:hidden"
          >
            <Container className="flex min-h-full flex-col">
              <nav aria-label="Mobile" className="border-border/60 flex flex-col divide-y">
                {links.map((item) => {
                  const isActive = isActivePath(item.path, pathname);

                  return (
                    <motion.div key={item.path} variants={itemVariants}>
                      <Link
                        href={item.path}
                        onClick={close}
                        className="group flex items-center gap-4 py-4 transition-colors"
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="text-muted-foreground text-[10px] font-medium tracking-[0.16em] uppercase sm:text-xs">
                            {item.label}
                          </span>
                          <p
                            className={cn(
                              "font-serif text-2xl font-medium tracking-[-0.03em] transition-colors md:text-3xl",
                              isActive
                                ? "text-primary font-semibold"
                                : "text-foreground group-hover:text-primary",
                            )}
                          >
                            {item.mobileLabel}
                          </p>
                        </div>

                        <ChevronRightIcon className="text-muted-foreground group-hover:text-primary ml-auto size-4 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              <motion.div variants={itemVariants} className="mt-auto space-y-3 py-8">
                <Suspense>
                  <Show when="signed-out">
                    <div className="flex items-center gap-3">
                      <Button
                        size="lg"
                        nativeButton={false}
                        render={<Link href="/sign-up" />}
                        onClick={close}
                        className="flex-1"
                      >
                        Join the family
                      </Button>
                      <Button
                        variant="outline"
                        size="lg"
                        nativeButton={false}
                        render={<Link href="/sign-in" />}
                        onClick={close}
                        className="w-max"
                      >
                        Log in
                      </Button>
                    </div>
                  </Show>

                  <div className="space-y-3">
                    <Show when="signed-in">
                      <div className="flex items-center gap-3">
                        <Button
                          size="lg"
                          nativeButton={false}
                          render={<Link href="/u/dashboard" />}
                          onClick={close}
                          className="flex-1"
                        >
                          Go to Dashboard
                        </Button>
                        <Popover open={mobileSignOutOpen} onOpenChange={setMobileSignOutOpen}>
                          <PopoverTrigger
                            render={
                              <Button type="button" variant="outline" size="lg" className="w-max" />
                            }
                          >
                            <LogOutIcon className="size-4" />
                            <span>Sign out</span>
                          </PopoverTrigger>
                          <PopoverContent align="end" side="top" className="w-64 space-y-3 p-4">
                            <div className="space-y-1">
                              <p className="text-sm font-semibold">Sign out?</p>
                              <p className="text-muted-foreground text-xs">
                                You will need to sign back in to access your dashboard.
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
                                variant="red"
                                size="sm"
                                isLoading={signingOut}
                                loadingTxt="Signing out.."
                                className="flex-1"
                                onClick={handleSignOut}
                              >
                                Sign me Out
                              </Button>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                    </Show>
                    <div className="flex items-center gap-3">
                      {canAccessStudio && (
                        <Button
                          variant="outline"
                          size="lg"
                          nativeButton={false}
                          render={<Link target="_blank" href={"/studio" as Route} />}
                          onClick={close}
                          className="w-max"
                        >
                          Open Studio
                        </Button>
                      )}
                      <Button
                        render={<Link href="/install" onClick={close} />}
                        nativeButton={false}
                        variant="dark"
                        className={cn("flex-1", canAccessStudio && "justify-between")}
                        size="lg"
                      >
                        <span>Install App</span>
                        <ChevronRightIcon className="size-4" />
                      </Button>
                    </div>
                  </div>
                </Suspense>
              </motion.div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
