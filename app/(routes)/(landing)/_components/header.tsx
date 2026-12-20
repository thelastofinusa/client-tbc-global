"use client";

import { cn } from "cn";
import { ChevronRightIcon } from "lucide-react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type React from "react";
import { Suspense } from "react";
import { IoClose, IoMenuSharp } from "react-icons/io5";
import { IconSwap, IconSwapItem } from "~/components/chanhdai/icon-swap";
import { useToggle } from "~/components/providers/toggle";
import { Button } from "~/components/shadcn/button";
import { Container } from "~/components/shared/container";
import { LogoComponent } from "~/components/shared/logo";
import { Show } from "~/components/shared/show";
import { navItems } from "~/constants/navigation";
import { isActivePath } from "~/lib/utils";

const easeOutExpo = [0.22, 1, 0.36, 1] as const;

const sheetVariants: Variants = {
  closed: {
    opacity: 0,
    y: -12,
    transition: { duration: 0.18, ease: easeOutExpo, when: "afterChildren" },
  },
  open: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.26,
      ease: easeOutExpo,
      when: "beforeChildren",
      staggerChildren: 0.05,
      delayChildren: 0.04,
    },
  },
};

const itemVariants: Variants = {
  closed: { opacity: 0, y: -8 },
  open: { opacity: 1, y: 0, transition: { duration: 0.22, ease: easeOutExpo } },
};

const links = navItems.filter((item) => (item.kind ?? "nav") === "nav");

export const Header: React.FC = () => {
  const pathname = usePathname();
  const { toggle, isOpen, close } = useToggle("menu");

  return (
    <>
      <header
        className={cn(
          "bg-background md:bg-background/85 sticky top-0 left-0 z-50 h-18 w-full backdrop-blur-md transition-colors md:h-18",
          isOpen && "bg-background border-b-transparent",
        )}
      >
        <Container className="size-full">
          <div className="flex size-full items-center justify-between gap-4">
            <div className="flex shrink-0 items-center justify-start xl:w-72">
              <LogoComponent path="/" />
            </div>

            <nav
              aria-label="Primary"
              className="hidden h-full flex-1 items-stretch justify-center lg:flex"
            >
              {links.map((item) => {
                const isActive = isActivePath(item.path, pathname);

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={close}
                    className={cn(
                      "relative flex items-center gap-2 px-3 text-xs font-semibold transition-colors xl:px-5",
                      "after:bg-foreground/20 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:transition-transform hover:after:scale-x-100 xl:after:inset-x-5",
                      isActive ? "text-primary" : "text-foreground/70 hover:text-foreground",
                    )}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="bg-primary absolute inset-x-3 bottom-0 z-10 h-0.5 xl:inset-x-5"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center justify-end gap-2 lg:shrink-0 xl:w-72">
              <Suspense>
                <Show when="signed-out">
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/sign-in" />}
                    className="hidden md:inline-flex lg:hidden"
                  >
                    <span>Log In</span>
                  </Button>
                  <Button
                    variant="red"
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/sign-up" />}
                    className="hidden md:inline-flex lg:hidden"
                  >
                    <span>Join the Family</span>
                    <ChevronRightIcon />
                  </Button>

                  <div className="hidden items-center gap-2 lg:flex">
                    <Button
                      variant="outline"
                      size="sm"
                      nativeButton={false}
                      render={<Link href="/sign-in" />}
                    >
                      <span>Log In</span>
                    </Button>
                    <Button
                      variant="red"
                      size="sm"
                      nativeButton={false}
                      render={<Link href="/sign-up" />}
                    >
                      <span>Join the Family</span>
                      <ChevronRightIcon size={16} />
                    </Button>
                  </div>
                </Show>
                <Show when="signed-in">
                  <Button
                    variant="dark"
                    nativeButton={false}
                    render={<Link href="/dashboard" />}
                    size="sm"
                  >
                    Dashboard
                  </Button>
                </Show>
              </Suspense>

              <Button
                variant={isOpen ? "outline" : "default"}
                size="icon"
                className="relative overflow-hidden lg:hidden size-9"
                onClick={toggle}
                aria-label="Toggle menu"
                aria-expanded={isOpen}
              >
                <IconSwap>
                  <IconSwapItem key={isOpen ? "close" : "open"}>
                    {isOpen ? <IoClose aria-hidden="true" /> : <IoMenuSharp aria-hidden="true" />}
                  </IconSwapItem>
                </IconSwap>
                <span className="sr-only">{isOpen ? "Close Menu" : "Open Menu"}</span>
              </Button>
            </div>
          </div>
        </Container>
      </header>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="mobile-nav"
            variants={sheetVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="bg-background fixed inset-x-0 top-18 bottom-0 z-40 overflow-y-auto md:top-20 lg:hidden"
          >
            <Container className="flex min-h-full flex-col">
              <nav aria-label="Mobile" className="flex flex-col divide-y">
                {links.map((item, i) => {
                  const isActive = isActivePath(item.path, pathname);

                  return (
                    <motion.div key={item.path} variants={itemVariants}>
                      <Link
                        href={item.path}
                        onClick={close}
                        className="group border-line flex items-center gap-4 py-4"
                      >
                        <span
                          className={cn(
                            "font-serif text-2xl font-medium tracking-[-0.04em]",
                            isActive ? "text-primary" : "text-foreground",
                          )}
                        >
                          {item.mobileLabel ?? item.label}
                        </span>
                        <ChevronRightIcon
                          size={20}
                          className="text-muted-foreground group-hover:text-primary ml-auto transition-transform group-hover:translate-x-1"
                        />
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              <motion.div variants={itemVariants} className="mt-auto pt-8 pb-2">
                <div className="flex flex-col gap-5 py-5">
                  <Suspense>
                    <Show when="signed-out">
                      <div className="flex items-center gap-3">
                        <Button
                          variant="default"
                          size="lg"
                          nativeButton={false}
                          render={<Link href="/sign-up" />}
                          onClick={close}
                          className="flex-1 sm:flex-none"
                        >
                          <span>Join the family</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="lg"
                          nativeButton={false}
                          render={<Link href="/sign-in" />}
                          onClick={close}
                        >
                          <span>Log in</span>
                        </Button>
                      </div>
                    </Show>
                    <Show when="signed-in">
                      <div className="flex items-center gap-3">
                        <Button
                          size="lg"
                          nativeButton={false}
                          render={<Link href="/dashboard" />}
                          onClick={close}
                          className="flex-1 sm:flex-none"
                        >
                          <span>Go to dashboard</span>
                        </Button>
                      </div>
                    </Show>
                  </Suspense>
                </div>
              </motion.div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
