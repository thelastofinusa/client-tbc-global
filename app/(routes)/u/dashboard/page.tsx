"use client";

import { upload } from "@imagekit/next";
import {
  CameraIcon,
  CheckIcon,
  Loader2Icon,
  LogOutIcon,
  MailIcon,
  ShieldCheckIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/shadcn/avatar";
import { Button } from "~/components/shadcn/button";
import { Popover, PopoverContent, PopoverTrigger } from "~/components/shadcn/popover";
import { Separator } from "~/components/shadcn/separator";
import { createToastManager, toast } from "~/components/shadcn/toast";
import { Container } from "~/components/shared/container";

import { useRequireVerified } from "~/hooks/use-require-verified";
import { authClient, signOut } from "~/lib/auth/client";
import type { SessionUser } from "~/lib/auth/server";
import { getDiceBearAvatarUrl, getInitials } from "~/lib/utils";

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

export default function Dashboard() {
  const previewToastManager = createToastManager();
  const { requireVerified } = useRequireVerified();

  const { data: session, isPending, refetch } = authClient.useSession();
  const [signingOut, setSigningOut] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [signOutOpen, setSignOutOpen] = React.useState(false);
  const [committedImage, setCommittedImage] = React.useState<string | null>(null);
  // Draft preview URL from DiceBear (not saved until user clicks Save)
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

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut("/sign-in");
    } finally {
      setSigningOut(false);
    }
  }

  // Inside Dashboard:
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const id = previewToastManager.add({
      type: "success",
      title: "Avatar saved",
      description: "Your animated Gaze 3D avatar is live.",
      timeout: 0, // stays visible while inspecting if supported, or re-add on click
    });
    return () => {
      previewToastManager.close(id);
    };
  }, [previewToastManager.add, previewToastManager.close]);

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
      const authRes = await fetch("/api/imagekit/avatar-auth", {
        cache: "no-store",
      });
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
    <Container size="sm" className="py-4">
      <div className="flex flex-col gap-6">
        <Button nativeButton={false} render={<Link href="/" />} className="w-max">
          Bact to home
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="sr-only"
        />

        <div className="bg-card border-line flex flex-col gap-6 rounded-xl border p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handlePickFile}
              disabled={isPending || uploading}
              aria-label="Change profile picture"
              className="group relative size-14 shrink-0 cursor-pointer rounded-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed"
            >
              {isPending ? (
                <div className="bg-muted size-14 animate-pulse rounded-full" />
              ) : (
                <Avatar
                  className={`border-line size-14 border ${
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
                  <AvatarFallback className="bg-primary/15 text-primary border-primary/25 font-serif text-lg font-bold tracking-tight">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              )}

              <span
                className={`bg-background/85 border-line text-foreground absolute -right-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full border shadow-sm transition-transform group-hover:scale-105 ${
                  uploading ? "opacity-100" : ""
                }`}
              >
                {uploading ? (
                  <Loader2Icon className="size-3.5 animate-spin" />
                ) : (
                  <CameraIcon className="size-3.5" />
                )}
              </span>
            </button>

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
                    <p className="text-muted-foreground mt-1 text-xs">Member since {joinedLabel}</p>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading || isPending}
              onClick={handleGeneratePreview}
              className="shrink-0"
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
                  className="shrink-0"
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
                  className="shrink-0"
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
                      className="shrink-0"
                    />
                  }
                >
                  <LogOutIcon />
                  <span>Sign out</span>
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

        {/* Dev-only toast preview (remove before shipping) */}
        {process.env.NODE_ENV === "development" && (
          <>
            <Separator />
            <div className="border-line bg-muted flex flex-col gap-3 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wide uppercase">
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
                          description: "Sample notification from Dashboard.",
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
            </div>
          </>
        )}

        <Separator />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="bg-card border-line rounded-xl border p-4">
            <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
              Account ID
            </p>
            <p className="mt-1.5 truncate font-mono text-xs">
              {isPending ? "Loading..." : (user?.id ?? "—")}
            </p>
          </div>

          <div className="bg-card border-line rounded-xl border p-4">
            <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
              Email Status
            </p>
            <p className="mt-1.5 text-sm font-medium">
              {isPending ? "Checking..." : user?.emailVerified ? "Verified" : "Unverified"}
            </p>
          </div>
          <div className="bg-card border-line rounded-xl border p-4">
            <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
              Role
            </p>
            <p className="mt-1.5 text-sm font-medium">{user?.role}</p>
          </div>
        </div>
      </div>
    </Container>
  );
}
