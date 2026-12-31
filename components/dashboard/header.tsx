"use client";

import { upload } from "@imagekit/next";
import {
  CameraIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  Loader2Icon,
  LogOutIcon,
  MonitorIcon,
  MoonIcon,
  SettingsIcon,
  ShieldCheckIcon,
  SparklesIcon,
  SunIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { IoNotificationsOutline } from "react-icons/io5";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "~/components/shadcn/avatar";
import { Button } from "~/components/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/shadcn/dropdown-menu";
import { SidebarTrigger } from "~/components/shadcn/sidebar";
import { toast } from "~/components/shadcn/toast";
import { Container } from "~/components/shared/container";
import { useRequireVerified } from "~/hooks/use-require-verified";
import { authClient, signOut, useSession } from "~/lib/auth/client";
import { canAccess, type Role } from "~/lib/dashboard/access-control";
import { getUnreadNotificationCountAction } from "~/lib/dashboard/actions";
import { getDiceBearAvatarUrl, getInitials } from "~/lib/utils";
import { useTheme } from "../providers/theme";
import { useToggle } from "../providers/toggle";
import { DashboardBreadcrumbs } from "./breadcrumbs";
import { dashboardHeaderLinks, isDashboardActive } from "./nav-config";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB

const THEME_CYCLE = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
] as const;

export const DashboardHeader = ({ role }: { role: Role }) => {
  const { requireVerified } = useRequireVerified();
  const pathname = usePathname();
  const { data: session, isPending, refetch } = useSession();
  const { theme, setTheme } = useTheme();
  const {
    isOpen: menuOpen,
    open: openMenu,
    close: closeMenu,
  } = useToggle("account-menu");

  const [signingOut, setSigningOut] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [confirmSignOut, setConfirmSignOut] = React.useState(false);
  const [committedImage, setCommittedImage] = React.useState<string | null>(
    null,
  );
  const [draftAvatarUrl, setDraftAvatarUrl] = React.useState<string | null>(
    null,
  );
  const [unreadCount, setUnreadCount] = React.useState(0);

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
  const activeTheme = theme ?? "system";
  const activeThemeIndex = Math.max(
    0,
    THEME_CYCLE.findIndex((t) => t.value === activeTheme),
  );
  const currentTheme = THEME_CYCLE[activeThemeIndex] ?? THEME_CYCLE[2];
  const ThemeIcon = currentTheme.icon;

  const accessibleLinks = dashboardHeaderLinks.filter((item) =>
    canAccess(role, item.section),
  );

  React.useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: refetch when the route changes
  React.useEffect(() => {
    if (!user) return;
    let active = true;
    const fetchUnreadCount = async () => {
      try {
        const count = await getUnreadNotificationCountAction();
        if (active) setUnreadCount(count);
      } catch {
        // Ignore errors
      }
    };
    fetchUnreadCount();
    return () => {
      active = false;
    };
  }, [user, pathname]);

  React.useEffect(() => {
    if (!menuOpen) setConfirmSignOut(false);
  }, [menuOpen]);

  function handleCycleTheme() {
    const next = THEME_CYCLE[(activeThemeIndex + 1) % THEME_CYCLE.length];
    setTheme(next.value);
  }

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
    <header className="border-border/70 bg-background/95 h-14 border-b backdrop-blur-sm">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="sr-only"
      />

      <Container size="lg" className="size-full">
        <nav className="flex h-full items-center gap-4">
          <SidebarTrigger variant="outline" size="icon-sm" className="-ml-1" />
          <DashboardBreadcrumbs />

          <div className="ml-auto flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              nativeButton={false}
              render={<Link href="/dashboard/notifications" />}
              aria-label={
                unreadCount > 0
                  ? `Notifications, ${unreadCount} unread`
                  : "Notifications"
              }
              className="relative"
            >
              <IoNotificationsOutline />
              {unreadCount > 0 && (
                <span className="bg-destructive text-destructive-foreground border-background absolute -top-1 -right-1 flex min-w-4 items-center justify-center rounded-full border px-1 text-[9px] leading-4 font-bold">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Button>

            <DropdownMenu
              open={menuOpen}
              onOpenChange={(nextOpen) => (nextOpen ? openMenu() : closeMenu())}
            >
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="dark-reverse"
                    size="xs"
                    disabled={isPending}
                    className="border-border rounded-full pr-2 pl-1 shadow-none"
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
                <ChevronDownIcon
                  className={`text-muted-foreground size-3 transition-transform duration-150 ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="border-border/80 bg-popover w-64 rounded-lg p-1 shadow-2xl"
              >
                {/* Compact single-row profile summary */}
                <div className="flex items-center gap-2.5 px-2 py-2">
                  <button
                    type="button"
                    onClick={handlePickFile}
                    disabled={isPending || uploading}
                    aria-label="Change profile picture"
                    className="group relative size-9 shrink-0 cursor-pointer rounded-full focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed"
                  >
                    <Avatar
                      className={`size-9 ${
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
                      <AvatarFallback className="bg-primary/15 text-primary text-xs font-bold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="bg-background/90 text-foreground absolute inset-0 flex items-center justify-center rounded-full opacity-0 transition-opacity group-hover:opacity-100">
                      {uploading ? (
                        <Loader2Icon className="size-3 animate-spin" />
                      ) : (
                        <CameraIcon className="size-3" />
                      )}
                    </span>
                  </button>

                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="flex items-center gap-1">
                      <p className="truncate text-[13px] font-semibold">
                        {displayName}
                      </p>
                      {user?.emailVerified && (
                        <ShieldCheckIcon
                          className="text-primary size-3 shrink-0"
                          aria-label="Verified"
                        />
                      )}
                    </div>
                    {user?.email && (
                      <p className="text-muted-foreground mt-0.5 truncate text-[11px]">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Inline draft preview save bar (only appears when shuffling) */}
                {draftAvatarUrl && (
                  <div className="bg-muted/60 mx-1 mb-1 flex items-center gap-1 rounded-lg p-1">
                    <Button
                      type="button"
                      size="xs"
                      disabled={uploading || isPending}
                      isLoading={uploading}
                      loadingTxt="Saving.."
                      onClick={handleSaveDraftAvatar}
                      className="h-7 flex-1 text-[11px]"
                    >
                      <CheckIcon className="size-3" />
                      Save avatar
                    </Button>
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={handleCancelDraft}
                      aria-label="Cancel avatar preview"
                      className="text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-md transition-colors disabled:opacity-50"
                    >
                      <XIcon className="size-3" />
                    </button>
                  </div>
                )}

                <DropdownMenuSeparator className="my-1" />

                {/* Quick avatar & theme actions */}
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    closeOnClick={false}
                    disabled={uploading || isPending}
                    onClick={handleGeneratePreview}
                    className="h-8 justify-between rounded-md px-2 text-xs font-medium"
                  >
                    <span className="flex items-center gap-2">
                      <SparklesIcon className="text-primary size-3.5" />
                      {draftAvatarUrl ? "Shuffle avatar" : "New avatar"}
                    </span>
                    <span className="text-muted-foreground font-mono text-[10px]">
                      3D
                    </span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    closeOnClick={false}
                    onClick={handleCycleTheme}
                    className="h-8 justify-between rounded-md px-2 text-xs font-medium"
                  >
                    <span className="flex items-center gap-2">
                      <ThemeIcon className="text-muted-foreground size-3.5" />
                      Theme
                    </span>
                    <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 font-mono text-[10px]">
                      {currentTheme.label}
                    </span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                {/* Role links */}
                {accessibleLinks.length > 0 && (
                  <>
                    <DropdownMenuSeparator className="my-1" />
                    <DropdownMenuGroup>
                      {accessibleLinks.map(({ label, href, icon: Icon }) => {
                        const active = isDashboardActive(href, pathname);
                        return (
                          <DropdownMenuItem
                            key={href}
                            render={<Link href={href} />}
                            aria-current={active ? "page" : undefined}
                            className={`h-8 justify-between rounded-md px-2 text-xs font-medium ${
                              active ? "bg-muted text-foreground" : ""
                            }`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <Icon
                                className="text-muted-foreground size-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="truncate">{label}</span>
                            </span>
                            {active && (
                              <span className="bg-primary size-1.5 shrink-0 rounded-full" />
                            )}
                          </DropdownMenuItem>
                        );
                      })}
                    </DropdownMenuGroup>
                  </>
                )}

                <DropdownMenuSeparator className="my-1" />

                {/* Settings */}
                <DropdownMenuItem
                  render={<Link href="/dashboard/settings" />}
                  className="h-8 justify-between rounded-md px-2 text-xs font-medium"
                >
                  <span className="flex items-center gap-2">
                    <SettingsIcon
                      className="text-muted-foreground size-3.5"
                      aria-hidden="true"
                    />
                    Settings
                  </span>
                  <ChevronRightIcon className="text-muted-foreground size-3.5" />
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-1" />

                {/* Sign out */}
                {confirmSignOut ? (
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      disabled={signingOut}
                      onClick={() => setConfirmSignOut(false)}
                      className="h-8 flex-1 text-xs"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="xs"
                      isLoading={signingOut}
                      loadingTxt="..."
                      onClick={handleSignOut}
                      className="h-8 flex-1 text-xs"
                    >
                      Log out
                    </Button>
                  </div>
                ) : (
                  <DropdownMenuItem
                    variant="destructive"
                    disabled={signingOut || uploading}
                    closeOnClick={false}
                    onClick={() => setConfirmSignOut(true)}
                    className="h-8 justify-between rounded-md px-2 text-xs font-medium"
                  >
                    <span className="flex items-center gap-2">
                      <LogOutIcon className="size-3.5" />
                      Log out
                    </span>
                    <span className="text-muted-foreground font-mono text-[10px]">
                      {role.replace("_", " ")}
                    </span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </nav>
      </Container>
    </header>
  );
};
