"use client";

import { upload } from "@imagekit/next";
import {
  CameraIcon,
  CheckIcon,
  ChevronDownIcon,
  Loader2Icon,
  LogOutIcon,
  ShieldCheckIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react";
import * as React from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "~/components/shadcn/avatar";
import { Button } from "~/components/shadcn/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/shadcn/popover";
import { SidebarTrigger } from "~/components/shadcn/sidebar";
import { toast } from "~/components/shadcn/toast";
import { Container } from "~/components/shared/container";
import { useRequireVerified } from "~/hooks/use-require-verified";
import { authClient, signOut, useSession } from "~/lib/auth/client";
import { getDiceBearAvatarUrl, getInitials } from "~/lib/utils";
import { DashboardBreadcrumbs } from "./breadcrumbs";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB

export const DashboardHeader = () => {
  const { requireVerified } = useRequireVerified();
  const { data: session, isPending, refetch } = useSession();

  const [menuOpen, setMenuOpen] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [confirmSignOut, setConfirmSignOut] = React.useState(false);
  const [committedImage, setCommittedImage] = React.useState<string | null>(
    null,
  );
  const [draftAvatarUrl, setDraftAvatarUrl] = React.useState<string | null>(
    null,
  );

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const previewUrlRef = React.useRef<string | null>(null);

  const user = session?.user ?? null;
  const serverImage = committedImage ?? user?.image ?? null;

  const [optimisticImage, setOptimisticImage] = React.useOptimistic<
    string | null,
    string | null
  >(serverImage, (_current, nextImage) => nextImage);

  const displayedImage = draftAvatarUrl ?? optimisticImage;
  const displayName =
    user?.name?.trim() || user?.email?.split("@")[0] || "Member";
  const initials = getInitials(displayName);

  React.useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  // Reset inline confirmation when dropdown closes
  React.useEffect(() => {
    if (!menuOpen) setConfirmSignOut(false);
  }, [menuOpen]);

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
            updateRes.error.message ||
              updateRes.error.code ||
              "Failed to save avatar.",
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
          description:
            err instanceof Error ? err.message : "Could not save avatar.",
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
          updateRes.error.message ||
            updateRes.error.code ||
            "Failed to save avatar.",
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
        description:
          err instanceof Error
            ? err.message
            : "Could not update profile picture.",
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
    <header className="h-14 border-b">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="sr-only"
      />

      <Container size="lg" className="size-full">
        <nav className="flex h-full items-center gap-4">
          <SidebarTrigger variant="outline" size="icon-xs" className="-ml-1" />
          <DashboardBreadcrumbs />

          <div className="ml-auto">
            <Popover open={menuOpen} onOpenChange={setMenuOpen}>
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isPending}
                    className="gap-2 rounded-full pr-2.5 pl-1.5"
                  />
                }
              >
                <Avatar className="size-5 shrink-0">
                  <AvatarImage
                    key={displayedImage ?? "fallback"}
                    src={displayedImage ?? undefined}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-primary/15 text-primary text-[9px] font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="max-w-28 truncate">{displayName}</span>
                <ChevronDownIcon
                  className={`text-muted-foreground size-3.5 transition-transform duration-150 ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </PopoverTrigger>

              <PopoverContent
                align="end"
                sideOffset={8}
                className="w-80 overflow-hidden rounded-2xl p-0 shadow-lg"
              >
                {/* Identity & Avatar Stage */}
                <div className="bg-muted/40 border-border/70 border-b p-4">
                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={handlePickFile}
                      disabled={isPending || uploading}
                      aria-label="Change profile picture"
                      className="group relative size-13 shrink-0 cursor-pointer rounded-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed"
                    >
                      <Avatar
                        className={`border-background size-13 border-2 shadow-sm ${
                          draftAvatarUrl ? "ring-primary ring-2" : ""
                        }`}
                      >
                        <AvatarImage
                          key={displayedImage ?? "fallback"}
                          src={displayedImage ?? undefined}
                          alt={displayName}
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                        <AvatarFallback className="bg-primary/15 text-primary font-serif text-base font-bold">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <span className="bg-background text-foreground border-border absolute -right-0.5 -bottom-0.5 flex size-5.5 items-center justify-center rounded-full border shadow-xs transition-transform group-hover:scale-105">
                        {uploading ? (
                          <Loader2Icon className="size-3 animate-spin" />
                        ) : (
                          <CameraIcon className="size-3" />
                        )}
                      </span>
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate font-serif text-base font-bold tracking-tight">
                          {displayName}
                        </p>
                        {user?.emailVerified && (
                          <span className="bg-primary/10 text-primary inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-medium">
                            <ShieldCheckIcon className="size-2.5" />
                            Verified
                          </span>
                        )}
                      </div>
                      {user?.email && (
                        <p className="text-muted-foreground mt-0.5 truncate text-xs">
                          {user.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Subtle inline DiceBear controls */}
                  <div className="mt-3.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={uploading || isPending}
                      onClick={handleGeneratePreview}
                      className="bg-background text-foreground hover:bg-accent border-border/80 inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-50"
                    >
                      <SparklesIcon className="text-primary size-3" />
                      {draftAvatarUrl ? "Regenerate" : "Generate avatar"}
                    </button>

                    {draftAvatarUrl && (
                      <>
                        <Button
                          type="button"
                          size="xs"
                          disabled={uploading || isPending}
                          isLoading={uploading}
                          loadingTxt="Saving.."
                          onClick={handleSaveDraftAvatar}
                          className="h-7 rounded-full px-3 text-xs"
                        >
                          <CheckIcon className="size-3" />
                          Save
                        </Button>
                        <button
                          type="button"
                          disabled={uploading}
                          onClick={handleCancelDraft}
                          aria-label="Cancel avatar preview"
                          className="text-muted-foreground hover:text-foreground hover:bg-background/80 ml-auto inline-flex size-7 items-center justify-center rounded-full transition-colors disabled:pointer-events-none disabled:opacity-50"
                        >
                          <XIcon className="size-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="p-1.5">
                  {confirmSignOut ? (
                    <div className="bg-muted/50 space-y-2.5 rounded-xl p-3">
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold">Sign out?</p>
                        <p className="text-muted-foreground text-[11px]">
                          You&apos;ll need to sign back in to access the
                          dashboard.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          disabled={signingOut}
                          onClick={() => setConfirmSignOut(false)}
                          className="h-7 flex-1 text-xs"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="xs"
                          isLoading={signingOut}
                          loadingTxt="Signing out.."
                          onClick={handleSignOut}
                          className="h-7 flex-1 text-xs"
                        >
                          Sign out
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={signingOut || uploading}
                      onClick={() => setConfirmSignOut(true)}
                      className="text-destructive hover:bg-destructive/10 flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-50"
                    >
                      <span className="flex items-center gap-2">
                        <LogOutIcon className="size-3.5" />
                        Sign out
                      </span>
                      <span className="text-muted-foreground font-mono text-[10px]">
                        Session
                      </span>
                    </button>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </nav>
      </Container>
    </header>
  );
};
