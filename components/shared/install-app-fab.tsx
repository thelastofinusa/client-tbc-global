"use client";

import { cn } from "cn";
import { Image } from "keltra/image/next";
import {
  CheckIcon,
  DownloadIcon,
  LaptopIcon,
  MoreVerticalIcon,
  PlusSquareIcon,
  ShareIcon,
  SmartphoneIcon,
  XIcon,
} from "lucide-react";
import * as React from "react";
import { FaAndroid, FaApple } from "react-icons/fa";
import type { IconType } from "react-icons/lib";
import { Button } from "~/components/shadcn/button";
import { siteConfig } from "~/config/site.config";
import { getInitials } from "~/lib/utils";
import { useToggle } from "../providers/toggle";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type Platform = "ios" | "android" | "desktop";

interface IndexRow {
  code: string;
  action: string;
  control: string;
  icon: typeof ShareIcon;
}

interface PlatformSheet {
  label: string;
  icon: IconType;
  note: string;
  rows: IndexRow[];
}

const sheets: Record<Platform, PlatformSheet> = {
  ios: {
    label: "iPhone",
    icon: FaApple,
    note: "Open in Safari first — shortcuts can't be pinned from in-app browsers.",
    rows: [
      { code: "01", action: "Open share menu", control: "Share", icon: ShareIcon },
      { code: "02", action: "Pin shortcut", control: "Add to Home Screen", icon: PlusSquareIcon },
      { code: "03", action: "Save app", control: "Add", icon: CheckIcon },
    ],
  },
  android: {
    label: "Android",
    icon: FaAndroid,
    note: "Works best in Chrome with offline-ready launch support.",
    rows: [
      { code: "01", action: "Open browser options", control: "⋮ Menu", icon: MoreVerticalIcon },
      { code: "02", action: "Choose install", control: "Install app", icon: SmartphoneIcon },
      { code: "03", action: "Confirm dialog", control: "Install", icon: CheckIcon },
    ],
  },
  desktop: {
    label: "Desktop",
    icon: LaptopIcon,
    note: "Launches in its own window without browser chrome.",
    rows: [
      { code: "01", action: "Click address-bar icon", control: "Install", icon: DownloadIcon },
      { code: "02", action: "Select app entry", control: siteConfig.slogan, icon: SmartphoneIcon },
      { code: "03", action: "Launch standalone", control: "Install", icon: CheckIcon },
    ],
  },
};

function detectPlatform(): Platform {
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return "ios";
  if (/android/.test(ua)) return "android";
  return "desktop";
}

export function InstallAppFab() {
  const { toggle, close, isOpen } = useToggle("installation");

  const [isInstalled, setIsInstalled] = React.useState(false);
  const [platform, setPlatform] = React.useState<Platform>("desktop");
  const [deferredPrompt, setDeferredPrompt] = React.useState<BeforeInstallPromptEvent | null>(null);
  const [isPrompting, setIsPrompting] = React.useState(false);

  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setPlatform(detectPlatform());

    const checkStandalone = () => {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
      setIsInstalled(standalone);
    };

    checkStandalone();

    const mq = window.matchMedia("(display-mode: standalone)");
    mq.addEventListener("change", checkStandalone);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      close();
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      mq.removeEventListener("change", checkStandalone);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [close]);

  React.useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        close();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen, close]);

  if (isInstalled) return null;

  const handleNativeInstall = async () => {
    if (!deferredPrompt) return;
    setIsPrompting(true);
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setDeferredPrompt(null);
        close();
      }
    } finally {
      setIsPrompting(false);
    }
  };

  const active = sheets[platform];
  const appCode = getInitials(siteConfig.title);

  return (
    <div
      ref={rootRef}
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex flex-col items-end gap-2.5 sm:right-5"
    >
      {isOpen && (
        <aside
          aria-label="Install app instructions"
          className="border-line bg-background text-foreground flex max-h-[75dvh] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-none border"
        >
          {/* Monochrome header */}
          <div className="border-line flex shrink-0 items-center justify-between gap-3 border-b px-3.5 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="border-line relative size-8 shrink-0 overflow-hidden border">
                <Image
                  src="/icons/icon-192x192.png"
                  alt=""
                  fill
                  sizes="32px"
                  className="object-contain p-1 grayscale"
                />
              </div>
              <div className="min-w-0">
                <p className="text-muted-foreground text-[9px] font-semibold tracking-[0.2em] uppercase">
                  Install
                </p>
                <p className="truncate font-serif text-sm leading-tight font-bold tracking-[-0.02em]">
                  {appCode} · {active.label}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Close install instructions"
              onClick={close}
              className="rounded-none"
            >
              <XIcon className="size-3.5" />
            </Button>
          </div>

          {/* Monochrome tabs */}
          <div
            role="tablist"
            aria-label="Platform instructions"
            className="border-line divide-line grid shrink-0 grid-cols-3 divide-x border-b"
          >
            {(Object.keys(sheets) as Platform[]).map((key) => {
              const item = sheets[key];
              const Icon = item.icon;
              const selected = platform === key;

              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setPlatform(key)}
                  className={cn(
                    "flex items-center justify-center gap-1.5 py-2 text-[10px] font-semibold tracking-[0.14em] uppercase transition-colors",
                    selected
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="size-3 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Step ledger */}
          <ol className="divide-line min-h-0 flex-1 divide-y overflow-y-auto overscroll-contain">
            {active.rows.map((row) => {
              const RowIcon = row.icon;
              return (
                <li
                  key={row.code}
                  className="grid grid-cols-[1.75rem_1fr_auto] items-center gap-2.5 px-3.5 py-3 text-xs"
                >
                  <span className="text-muted-foreground font-serif text-xs font-bold">
                    {row.code}
                  </span>
                  <div className="flex min-w-0 items-center gap-2">
                    <RowIcon
                      className="text-muted-foreground size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{row.action}</span>
                  </div>
                  <span className="border-line text-muted-foreground shrink-0 border px-1.5 py-0.5 text-[10px] font-medium">
                    {row.control}
                  </span>
                </li>
              );
            })}
          </ol>

          {/* Footer */}
          <div className="border-line flex shrink-0 flex-col gap-2.5 border-t px-3.5 py-2.5">
            <p className="text-muted-foreground text-[11px] leading-relaxed">{active.note}</p>
            {deferredPrompt && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isPrompting}
                onClick={handleNativeInstall}
                className="w-full rounded-none"
              >
                <DownloadIcon className="size-3.5" aria-hidden="true" />
                <span>{isPrompting ? "Installing…" : "Install Now"}</span>
              </Button>
            )}
          </div>
        </aside>
      )}

      <Button
        variant="outline"
        type="button"
        size="sm"
        aria-expanded={isOpen}
        aria-label="Install app"
        onClick={toggle}
        className="border-line bg-background text-foreground hover:bg-foreground hover:text-background rounded-none border px-3.5"
      >
        {isOpen ? (
          <XIcon className="size-3.5" aria-hidden="true" />
        ) : (
          <DownloadIcon className="size-3.5" aria-hidden="true" />
        )}
        <span className="text-[10px] font-semibold tracking-[0.16em] uppercase">
          {isOpen ? "Close" : "Get App"}
        </span>
      </Button>
    </div>
  );
}
