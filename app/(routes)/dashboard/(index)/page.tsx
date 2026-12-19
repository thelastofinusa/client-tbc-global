"use client";

import { LogOutIcon, MailIcon, ShieldCheckIcon } from "lucide-react";
import * as React from "react";
import { Button } from "~/components/shadcn/button";
import { Separator } from "~/components/shadcn/separator";
import { authClient, signOut } from "~/lib/auth/client";
import { getInitials } from "~/lib/utils";

type SessionUser = {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  emailVerified?: boolean | null;
  createdAt?: string | Date | null;
};

function formatJoinedDate(value: string | Date | null | undefined) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function Dashboard() {
  const { data: session, isPending } = authClient.useSession();
  const [imgError, setImgError] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);

  const user = (session?.user ?? null) as SessionUser | null;
  const displayName = user?.name?.trim() || user?.email?.split("@")[0] || "Member";
  const initials = getInitials(displayName);
  const joinedLabel = formatJoinedDate(user?.createdAt);
  const showAvatarImage = Boolean(user?.image) && !imgError;

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut("/sign-in");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <div className="bg-card border-line flex flex-col gap-6 rounded-xl border p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {isPending ? (
            <div className="bg-muted size-14 shrink-0 animate-pulse rounded-full" />
          ) : showAvatarImage ? (
            <img
              src={user!.image!}
              alt={displayName}
              onError={() => setImgError(true)}
              referrerPolicy="no-referrer"
              className="border-line size-14 shrink-0 rounded-full border object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="bg-primary/15 text-primary border-primary/25 flex size-14 shrink-0 items-center justify-center rounded-full border font-serif text-lg font-bold tracking-tight"
            >
              {initials}
            </div>
          )}

          <div className="min-w-0">
            {isPending ? (
              <div className="flex flex-col gap-2">
                <div className="bg-muted h-5 w-36 animate-pulse rounded" />
                <div className="bg-muted h-4 w-48 animate-pulse rounded" />
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate font-serif text-2xl font-extrabold tracking-[-0.04em]">
                    {displayName}
                  </h1>
                  {user?.emailVerified && (
                    <span className="bg-primary/10 text-primary inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium">
                      <ShieldCheckIcon className="size-3" />
                      Verified
                    </span>
                  )}
                </div>

                {user?.email && (
                  <p className="text-muted-foreground mt-0.5 flex items-center gap-1.5 truncate text-sm">
                    <MailIcon className="size-3.5 shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </p>
                )}

                {joinedLabel && (
                  <p className="text-muted-foreground mt-1 text-xs">
                    Member since {joinedLabel}
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={signingOut}
          isLoading={signingOut}
          loadingTxt="Signing out.."
          onClick={handleSignOut}
          className="shrink-0 self-start sm:self-center"
        >
          <LogOutIcon className="size-4" />
          Sign out
        </Button>
      </div>

      <Separator />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="bg-card border-line rounded-xl border p-4">
          <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
            Account ID
          </p>
          <p className="mt-1.5 truncate font-mono text-xs">
            {isPending ? "Loading..." : (user?.id ?? "—")}
          </p>
        </div>

        <div className="bg-card border-line rounded-xl border p-4">
          <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
            Email Status
          </p>
          <p className="mt-1.5 text-sm font-medium">
            {isPending
              ? "Checking..."
              : user?.emailVerified
                ? "Verified"
                : "Unverified"}
          </p>
        </div>
      </div>
    </div>
  );
}
