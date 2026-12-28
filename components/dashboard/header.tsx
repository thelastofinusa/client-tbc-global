"use client";

import { upload } from "@imagekit/next";
import {
  CameraIcon,
  CheckIcon,
  ChevronDownIcon,
  Loader2Icon,
  LogOutIcon,
  MailIcon,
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
import { Separator } from "~/components/shadcn/separator";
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
                    className="gap-2 pl-1.5"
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
                <ChevronDownIcon className="text-muted-foreground size-3.5" />
              </PopoverTrigger>

              <PopoverContent align="end" className="w-72 p-0">
                {/* Identity Header */}
                <div className="flex items-center gap-3 p-4">
                  <button
                    type="button"
                    onClick={handlePickFile}
                    disabled={isPending || uploading}
                    aria-label="Change profile picture"
                    className="group relative size-11 shrink-0 cursor-pointer rounded-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed"
                  >
                    <Avatar
                      className={`border-line size-11 border ${
                        draftAvatarUrl
                          ? "ring-primary ring-2 ring-offset-2"
                          : ""
                      }`}
                    >
                      <AvatarImage
                        key={displayedImage ?? "fallback"}
                        src={displayedImage ?? undefined}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        className="object-cover"
                      />
                      <AvatarFallback className="bg-primary/15 text-primary font-serif text-sm font-bold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="bg-background/90 border-line text-foreground absolute -right-0.5 -bottom-0.5 flex size-5 items-center justify-center rounded-full border shadow-sm">
                      {uploading ? (
                        <Loader2Icon className="size-3 animate-spin" />
                      ) : (
                        <CameraIcon className="size-3" />
                      )}
                    </span>
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-semibold">
                        {displayName}
                      </p>
                      {user?.emailVerified && (
                        <ShieldCheckIcon className="text-primary size-3.5 shrink-0" />
                      )}
                    </div>
                    {user?.email && (
                      <p className="text-muted-foreground flex items-center gap-1 truncate text-xs">
                        <MailIcon className="size-3 shrink-0" />
                        <span className="truncate">{user.email}</span>
                      </p>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Avatar Generator */}
                <div className="flex flex-col gap-2 p-2">
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploading || isPending}
                      onClick={handleGeneratePreview}
                      className="flex-1 justify-start"
                    >
                      <SparklesIcon className="size-3.5" />
                      {draftAvatarUrl ? "Regenerate" : "Generate avatar"}
                    </Button>

                    {draftAvatarUrl && (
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
                          size="icon-sm"
                          disabled={uploading}
                          onClick={handleCancelDraft}
                          aria-label="Cancel avatar preview"
                        >
                          <XIcon className="size-3.5" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Sign out */}
                <div className="p-2">
                  {confirmSignOut ? (
                    <div className="space-y-2 p-1">
                      <p className="text-muted-foreground text-xs">
                        Sign out of your account?
                      </p>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={signingOut}
                          onClick={() => setConfirmSignOut(false)}
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          isLoading={signingOut}
                          loadingTxt="Signing out.."
                          onClick={handleSignOut}
                          className="flex-1"
                        >
                          Sign out
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={signingOut || uploading}
                      onClick={() => setConfirmSignOut(true)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 w-full justify-start"
                    >
                      <LogOutIcon className="size-3.5" />
                      Sign out
                    </Button>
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
