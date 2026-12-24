"use client";

import { cn } from "cn";
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  LayoutGridIcon,
  LogOutIcon,
  SettingsIcon,
  ShieldIcon,
  UsersIcon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/shadcn/avatar";
import { Button } from "~/components/shadcn/button";
import { Popover, PopoverContent, PopoverTrigger } from "~/components/shadcn/popover";
import { Container } from "~/components/shared/container";
import { authClient, signOut } from "~/lib/auth/client";
import { getInitials } from "~/lib/utils";

const TABS = [
  { href: "/u/dashboard", label: "Overview", icon: LayoutGridIcon },
  { href: "/u/members", label: "Members", icon: UsersIcon },
  { href: "/u/roles", label: "Roles", icon: ShieldIcon },
  { href: "/u/events", label: "Events", icon: CalendarDaysIcon },
  { href: "/u/settings", label: "Settings", icon: SettingsIcon },
] as const;

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const [signingOut, setSigningOut] = React.useState(false);
  const [signOutOpen, setSignOutOpen] = React.useState(false);

  const user = session?.user;
  const displayName = user?.name?.trim() || user?.email?.split("@")[0] || "Member";
  const initials = getInitials(displayName);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut("/sign-in");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="bg-background text-foreground min-h-screen">
      <header className="border-border bg-card sticky top-0 z-40 border-b">
        <Container className="flex flex-col">
          <div className="flex h-15 items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={<Link href="/" />}
                className="text-muted-foreground hover:text-foreground -ml-2 gap-1.5 px-2"
              >
                <ArrowLeftIcon className="size-3.5" />
                <span className="hidden sm:inline">Home</span>
              </Button>
              <span className="bg-border h-4 w-px" />
              <Link
                href="/u/dashboard"
                className="truncate font-serif text-xl font-extrabold tracking-[-0.04em]"
              >
                House Ledger
              </Link>
              <span className="border-accent/60 bg-accent/15 text-foreground hidden rounded-sm border px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.16em] uppercase md:inline-block">
                Church OS
              </span>
            </div>

            <Popover open={signOutOpen} onOpenChange={setSignOutOpen}>
              <PopoverTrigger
                render={
                  <button
                    type="button"
                    className="border-border bg-background hover:bg-secondary flex cursor-pointer items-center gap-2 rounded-full border py-1 pr-3 pl-1 transition-colors"
                  />
                }
              >
                <Avatar className="border-border size-7 border">
                  <AvatarImage
                    src={user?.image ?? undefined}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-primary/15 text-primary font-serif text-xs font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-32 truncate text-xs font-semibold sm:inline">
                  {displayName}
                </span>
              </PopoverTrigger>

              <PopoverContent align="end" className="brutal-card w-64 space-y-3 p-4">
                <div className="space-y-0.5">
                  <p className="truncate text-sm font-semibold">{displayName}</p>
                  {user?.email && (
                    <p className="text-muted-foreground truncate text-xs">{user.email}</p>
                  )}
                </div>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={signingOut}
                    onClick={() => setSignOutOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="red"
                    size="sm"
                    isLoading={signingOut}
                    loadingTxt="Signing out.."
                    onClick={handleSignOut}
                    className="flex-1"
                  >
                    <LogOutIcon className="size-3.5" />
                    Sign out
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <nav
            aria-label="Dashboard sections"
            className="-mb-px flex items-center gap-1 overflow-x-auto"
          >
            {TABS.map(({ href, label, icon: Icon }) => {
              const active =
                href === "/u/dashboard" ? pathname === "/u/dashboard" : pathname.startsWith(href);

              return (
                <Link
                  key={href}
                  href={href as Route}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-sm whitespace-nowrap transition-colors",
                    active
                      ? "border-primary text-foreground font-semibold"
                      : "text-muted-foreground hover:text-foreground border-transparent",
                  )}
                >
                  <Icon className="size-3.5" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </Container>
      </header>

      <main className="py-8 md:py-10">
        <Container>{children}</Container>
      </main>
    </div>
  );
}
