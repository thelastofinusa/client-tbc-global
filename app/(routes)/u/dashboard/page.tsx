"use client";

import { upload } from "@imagekit/next";
import {
  ArrowUpRightIcon,
  CalendarDaysIcon,
  CameraIcon,
  CheckIcon,
  Loader2Icon,
  LogOutIcon,
  MailIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
  XIcon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/shadcn/avatar";
import { Button } from "~/components/shadcn/button";
import { Popover, PopoverContent, PopoverTrigger } from "~/components/shadcn/popover";
import { Separator } from "~/components/shadcn/separator";
import { createToastManager, toast } from "~/components/shadcn/toast";
import { useRequireVerified } from "~/hooks/use-require-verified";
import { authClient, signOut } from "~/lib/auth/client";
import { getDiceBearAvatarUrl, getInitials } from "~/lib/utils";

type SessionUser = {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  emailVerified?: boolean | null;
  createdAt?: string | Date | null;
};

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB

function formatJoinedDate(value: string | Date | null | undefined) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(date);
}

const LEDGER_METRICS = [
  { code: "01", label: "Members", value: "—", note: "Directory sync pending" },
  { code: "02", label: "Roles", value: "5", note: "Admin, Leader, Worship, Media, Member" },
  { code: "03", label: "Weekly Rhythm", value: "—", note: "Sanity services feed" },
  { code: "04", label: "Special Events", value: "—", note: "Upcoming gatherings" },
] as const;

const DESK_LINKS = [
  {
    href: "/u/dashboard/members",
    title: "Members Directory",
    meta: "Roster & verification",
    icon: UsersIcon,
  },
  {
    href: "/u/dashboard/roles",
    title: "Roles & Permissions",
    meta: "Ministry access matrix",
    icon: ShieldCheckIcon,
  },
  {
    href: "/u/dashboard/events",
    title: "Services & Events",
    meta: "Rhythms & registrations",
    icon: CalendarDaysIcon,
  },
] as const;

export default function DashboardOverviewPage() {
  const previewToastManager = createToastManager();
  const { requireVerified } = useRequireVerified();

  const { data: session, isPending, refetch } = authClient.useSession();
  const [signingOut, setSigningOut] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [signOutOpen, setSignOutOpen] = React.useState(false);
  const [committedImage, setCommittedImage] = React.useState<string | null>(null);
  const [draftAvatarUrl, setDraftAvatarUrl] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const previewUrlRef = React.useRef<string | null>(null);

  const user = (session?.user ?? null) as SessionUser | null;
  const serverImage = committedImage ?? user?.image ?? null;

  const [optimisticImage, setOptimisticImage] = React.useOptimistic<string | null, string | null>(
    serverImage,
    (_current, nextImage) => nextImage,
  );

  const displayedImage = draftAvatarUrl ?? optimisticImage;
  const displayName = user?.name?.trim() || user?.email?.split("@")[0] || "Member";
  const initials = getInitials(displayName);
  const joinedLabel = formatJoinedDate(user?.createdAt);

  React.useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const id = previewToastManager.add({
      type: "success",
      title: "Avatar saved",
      description: "Your animated Gaze 3D avatar is live.",
      timeout: 0,
    });
    return () => {
      previewToastManager.close(id);
    };
  }, [previewToastManager.add, previewToastManager.close]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut("/sign-in");
    } finally {
      setSigningOut(false);
    }
  }

  function handlePickFile() {
    if (uploading || isPending) return;
    requireVerified(() => fileInputRef.current?.click());
  }

  function handleGeneratePreview() {
    if (uploading || isPending) return;
    requireVerified(() => setDraftAvatarUrl(getDiceBearAvatarUrl()));
  }

  function handleCancelDraft() {
    if (uploading) return;
    setDraftAvatarUrl(null);
  }

  async function handleSaveDraftAvatar() {
    if (!draftAvatarUrl || uploading || isPending) return;

    const allowed = requireVerified(async () => {
      const previousImage = serverImage;
      const imageToSave = draftAvatarUrl;

      setUploading(true);
      React.startTransition(() => {
        setOptimisticImage(imageToSave);
      });

      try {
        const updateRes = await authClient.updateUser({ image: imageToSave });
        if (updateRes?.error) {
          throw new Error(
            updateRes.error.message || updateRes.error.code || "Failed to save avatar.",
          );
        }

        setCommittedImage(imageToSave);
        setDraftAvatarUrl(null);
        await refetch?.();

        toast.add({
          type: "success",
          title: "Avatar saved",
          description: "Your animated Gaze 3D avatar is live.",
        });
      } catch (err) {
        setCommittedImage(previousImage);
        React.startTransition(() => {
          setOptimisticImage(previousImage);
        });

        toast.add({
          type: "error",
          title: "Save failed",
          description: err instanceof Error ? err.message : "Could not save avatar.",
        });
      } finally {
        setUploading(false);
      }
    });

    if (!allowed) return;
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.add({
        type: "error",
        title: "Invalid file",
        description: "Please choose an image file (PNG, JPG, or WebP).",
      });
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      toast.add({
        type: "error",
        title: "File too large",
        description: "Profile pictures must be 5 MB or smaller.",
      });
      return;
    }

    const previousImage = serverImage;
    const objectUrl = URL.createObjectURL(file);

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    previewUrlRef.current = objectUrl;

    setDraftAvatarUrl(null);
    setUploading(true);

    React.startTransition(() => {
      setOptimisticImage(objectUrl);
    });

    try {
      const authRes = await fetch("/api/imagekit/avatar-auth", { cache: "no-store" });
      if (!authRes.ok) {
        throw new Error("Could not authorize upload.");
      }

      const authParams = (await authRes.json()) as {
        signature: string;
        expire: number;
        token: string;
        publicKey: string;
        folder: string;
      };

      const ext = file.name.split(".").pop() || "jpg";
      const uploadRes = await upload({
        file,
        fileName: `avatar-${Date.now()}.${ext}`,
        folder: authParams.folder,
        publicKey: authParams.publicKey,
        signature: authParams.signature,
        expire: authParams.expire,
        token: authParams.token,
        useUniqueFileName: true,
      });

      if (!uploadRes.url) {
        throw new Error("Upload did not return an image URL.");
      }

      const updateRes = await authClient.updateUser({ image: uploadRes.url });
      if (updateRes?.error) {
        throw new Error(
          updateRes.error.message || updateRes.error.code || "Failed to save avatar.",
        );
      }

      setCommittedImage(uploadRes.url);
      await refetch?.();

      toast.add({
        type: "success",
        title: "Profile picture updated",
        description: "Your new avatar is live.",
      });
    } catch (err) {
      setCommittedImage(previousImage);
      React.startTransition(() => {
        setOptimisticImage(previousImage);
      });

      toast.add({
        type: "error",
        title: "Upload failed",
        description: err instanceof Error ? err.message : "Could not update profile picture.",
      });
    } finally {
      if (previewUrlRef.current === objectUrl) {
        URL.revokeObjectURL(objectUrl);
        previewUrlRef.current = null;
      }
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="sr-only"
      />

      {/* Editorial Page Title */}
      <div className="flex flex-col gap-2 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-primary font-mono text-xs font-bold tracking-[0.2em] uppercase">
            House Overview
          </p>
          <h1 className="mt-1 font-serif text-4xl font-extrabold tracking-[-0.05em] sm:text-5xl">
            {isPending ? "Loading member..." : displayName}
          </h1>
        </div>
        {joinedLabel && (
          <p className="text-muted-foreground font-mono text-xs uppercase">
            Member since {joinedLabel}
          </p>
        )}
      </div>

      {/* 1px Ruled Ledger Strip */}
      <div className="brutal-card brutal-card-xs grid grid-cols-2 divide-y divide-border overflow-hidden sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        {LEDGER_METRICS.map((m) => (
          <div key={m.code} className="p-5">
            <div className="flex items-center justify-between font-mono text-[11px] font-bold tracking-[0.16em] uppercase">
              <span className="text-muted-foreground">{m.label}</span>
              <span className="text-primary">{m.code}</span>
            </div>
            <p className="mt-3 font-serif text-3xl font-extrabold tracking-[-0.03em]">{m.value}</p>
            <p className="text-muted-foreground mt-1 text-xs">{m.note}</p>
          </div>
        ))}
      </div>

      {/* Asymmetric Desk: Profile Studio + House Links */}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        {/* Member Profile & Avatar Studio */}
        <section className="brutal-card brutal-card-sm flex flex-col justify-between gap-6 p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handlePickFile}
                disabled={isPending || uploading}
                aria-label="Change profile picture"
                className="group relative size-16 shrink-0 cursor-pointer rounded-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed"
              >
                {isPending ? (
                  <div className="bg-muted size-16 animate-pulse rounded-full" />
                ) : (
                  <Avatar
                    className={`border-border size-16 border ${
                      draftAvatarUrl ? "ring-primary ring-2 ring-offset-2" : ""
                    }`}
                  >
                    <AvatarImage
                      key={displayedImage ?? "fallback"}
                      src={displayedImage ?? undefined}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-primary/15 text-primary border-primary/25 font-serif text-xl font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                )}

                <span className="bg-background border-border text-foreground absolute -right-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full border transition-transform group-hover:scale-105">
                  {uploading ? (
                    <Loader2Icon className="size-3.5 animate-spin" />
                  ) : (
                    <CameraIcon className="size-3.5" />
                  )}
                </span>
              </button>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-serif text-xl font-extrabold tracking-[-0.03em]">
                    {isPending ? "Loading..." : displayName}
                  </span>
                  {user?.emailVerified && (
                    <span className="bg-primary/10 text-primary inline-flex items-center gap-1 rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
                      <ShieldCheckIcon className="size-3" />
                      Verified
                    </span>
                  )}
                </div>

                {user?.email && (
                  <p className="text-muted-foreground mt-1 flex items-center gap-1.5 truncate text-sm">
                    <MailIcon className="size-3.5 shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading || isPending}
                onClick={handleGeneratePreview}
              >
                <SparklesIcon className="size-3.5" />
                {draftAvatarUrl ? "Regenerate" : "Generate"}
              </Button>

              {draftAvatarUrl ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    disabled={uploading || isPending}
                    isLoading={uploading}
                    loadingTxt="Saving.."
                    onClick={handleSaveDraftAvatar}
                  >
                    <CheckIcon className="size-3.5" />
                    Save
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={uploading}
                    onClick={handleCancelDraft}
                    aria-label="Cancel avatar preview"
                  >
                    <XIcon className="size-3.5" />
                  </Button>
                </>
              ) : (
                <Popover open={signOutOpen} onOpenChange={setSignOutOpen}>
                  <PopoverTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={signingOut || uploading}
                      />
                    }
                  >
                    <LogOutIcon className="size-3.5" />
                    <span>Sign out</span>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="brutal-card w-64 space-y-3 p-4">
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
                        className="flex-1"
                        onClick={handleSignOut}
                      >
                        Sign me Out
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              )}
            </div>
          </div>

          <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
            <div>
              <p className="text-muted-foreground font-mono text-[10px] font-bold tracking-[0.16em] uppercase">
                Account ID
              </p>
              <p className="mt-1 truncate font-mono text-xs">
                {isPending ? "Loading..." : (user?.id ?? "—")}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground font-mono text-[10px] font-bold tracking-[0.16em] uppercase">
                Email Status
              </p>
              <p className="mt-1 text-sm font-medium">
                {isPending ? "Checking..." : user?.emailVerified ? "Verified" : "Unverified"}
              </p>
            </div>
          </div>
        </section>

        {/* Ministry Desk Stack */}
        <section className="brutal-card brutal-card-sm flex flex-col divide-y divide-border overflow-hidden">
          <div className="bg-navy px-5 py-3.5 text-white">
            <p className="text-accent font-mono text-[10px] font-bold tracking-[0.18em] uppercase">
              Ministry Desk
            </p>
            <h2 className="font-serif text-xl font-extrabold">Sections</h2>
          </div>

          {DESK_LINKS.map(({ href, title, meta, icon: Icon }) => (
            <Link
              key={href}
              href={href as Route}
              className="group hover:bg-secondary flex items-center justify-between gap-4 px-5 py-4 transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <span className="border-border bg-background grid size-9 place-items-center rounded-sm border">
                  <Icon className="text-primary size-4" />
                </span>
                <div>
                  <p className="font-serif text-lg font-extrabold leading-tight">{title}</p>
                  <p className="text-muted-foreground text-xs">{meta}</p>
                </div>
              </div>
              <ArrowUpRightIcon className="text-muted-foreground group-hover:text-primary size-4 shrink-0 transition-colors" />
            </Link>
          ))}
        </section>
      </div>

      {/* Dev-only toast preview */}
      {process.env.NODE_ENV === "development" && (
        <>
          <Separator />
          <div className="border-border bg-muted flex flex-wrap items-center justify-between gap-3 rounded-sm border px-4 py-3">
            <span className="font-mono text-[11px] font-bold tracking-[0.14em] uppercase">
              Toast Preview Controls
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(["success", "info", "warning", "error", "loading"] as const).map((type) => (
                <Button
                  key={type}
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    toast.add({
                      type,
                      title: `${type[0].toUpperCase()}${type.slice(1)} toast`,
                      description: "Sample notification from House Ledger.",
                    })
                  }
                >
                  {type}
                </Button>
              ))}
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  previewToastManager.add({
                    type: "success",
                    title: "Avatar saved",
                    description: "Your animated Gaze 3D avatar is live.",
                  })
                }
              >
                Re-show sample
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
