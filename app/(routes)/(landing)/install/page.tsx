"use client";

import { cn } from "cn";
import { Image } from "keltra/image/next";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  CheckIcon,
  DownloadIcon,
  LaptopIcon,
  MoreVerticalIcon,
  PlusSquareIcon,
  ShareIcon,
  SmartphoneIcon,
  WifiOffIcon,
  ZapIcon,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { FaAndroid, FaApple } from "react-icons/fa";
import type { IconType } from "react-icons/lib";
import { Button } from "~/components/shadcn/button";
import { Container } from "~/components/shared/container";
import { siteConfig } from "~/config/site.config";
import { QuickHero } from "../_components/quick-hero";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type Platform = "ios" | "android" | "desktop";

interface InstallStep {
  code: string;
  title: string;
  description: string;
  control: string;
  icon: typeof ShareIcon;
}

interface PlatformGuide {
  label: string;
  shortLabel: string;
  browser: string;
  icon: IconType;
  note: string;
  steps: InstallStep[];
}

const guides: Record<Platform, PlatformGuide> = {
  ios: {
    label: "iPhone / iPad",
    shortLabel: "iOS",
    browser: "Safari",
    icon: FaApple,
    note: "Open this page in Safari first — in-app browsers like WhatsApp or Instagram cannot pin web apps to your home screen.",
    steps: [
      {
        code: "01",
        title: "Open the Share menu",
        description: "Tap the Share icon located at the bottom center of Safari.",
        control: "Share",
        icon: ShareIcon,
      },
      {
        code: "02",
        title: "Add to Home Screen",
        description: "Scroll down the action sheet and tap Add to Home Screen.",
        control: "Add to Home Screen",
        icon: PlusSquareIcon,
      },
      {
        code: "03",
        title: "Confirm & launch",
        description: "Tap Add in the top-right corner to place the icon on your home screen.",
        control: "Add",
        icon: CheckIcon,
      },
    ],
  },
  android: {
    label: "Android",
    shortLabel: "Android",
    browser: "Chrome",
    icon: FaAndroid,
    note: "Works best in Chrome for full offline caching, background updates, and standalone app switching.",
    steps: [
      {
        code: "01",
        title: "Open browser menu",
        description: "Tap the three-dot menu icon in the top-right corner of Chrome.",
        control: "⋮ Menu",
        icon: MoreVerticalIcon,
      },
      {
        code: "02",
        title: "Select Install app",
        description: "Choose Install app or Add to Home screen from the dropdown list.",
        control: "Install app",
        icon: SmartphoneIcon,
      },
      {
        code: "03",
        title: "Confirm installation",
        description: "Tap Install in the prompt. The app will appear in your app drawer.",
        control: "Install",
        icon: CheckIcon,
      },
    ],
  },
  desktop: {
    label: "Desktop",
    shortLabel: "Desktop",
    browser: "Chrome / Edge",
    icon: LaptopIcon,
    note: "Runs in its own dedicated window without browser tabs, bookmarks, or address-bar clutter.",
    steps: [
      {
        code: "01",
        title: "Click the install icon",
        description: "Look for the install icon on the right side of your browser's address bar.",
        control: "Install",
        icon: DownloadIcon,
      },
      {
        code: "02",
        title: "Verify app details",
        description: `Confirm the app entry for ${siteConfig.slogan} in the dialog box.`,
        control: siteConfig.slogan,
        icon: SmartphoneIcon,
      },
      {
        code: "03",
        title: "Launch standalone",
        description: "Click Install to pin it to your dock, taskbar, or applications folder.",
        control: "Install",
        icon: CheckIcon,
      },
    ],
  },
};

const perks = [
  { icon: ZapIcon, label: "Instant launch" },
  { icon: WifiOffIcon, label: "Offline ready" },
  { icon: SmartphoneIcon, label: "Full-screen view" },
];

function detectPlatform(): Platform {
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return "ios";
  if (/android/.test(ua)) return "android";
  return "desktop";
}

export default function InstallPage() {
  const [platform, setPlatform] = React.useState<Platform>("desktop");
  const [isInstalled, setIsInstalled] = React.useState(false);
  const [deferredPrompt, setDeferredPrompt] = React.useState<BeforeInstallPromptEvent | null>(null);
  const [isPrompting, setIsPrompting] = React.useState(false);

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
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      mq.removeEventListener("change", checkStandalone);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleNativeInstall = async () => {
    if (!deferredPrompt) return;
    setIsPrompting(true);
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setDeferredPrompt(null);
      }
    } finally {
      setIsPrompting(false);
    }
  };

  const active = guides[platform];

  return (
    <section aria-label="Install app" className="w-full">
      <QuickHero
        eyebrow="Get the App"
        title={`Take ${siteConfig.slogan} to your home screen.`}
        description={`Pin ${siteConfig.title} to your home screen or desktop for faster launches, offline access, and a clean full-screen experience — no app store required.`}
      />

      <div className="bg-secondary flex-1">
        <Container size="lg" className="py-14 md:py-24">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left Column: Device Selector Pills + App Card */}
            <div className="space-y-5 lg:col-span-4 lg:sticky lg:top-24">
              {/* Floating Pill Selector */}
              <div
                role="tablist"
                aria-label="Choose your device"
                className="border-line bg-background inline-flex w-full shadow-sm rounded-md border p-1"
              >
                {(Object.keys(guides) as Platform[]).map((key) => {
                  const item = guides[key];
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
                        "flex flex-1 items-center justify-center gap-1.5 rounded-sm px-3 py-2 text-xs font-semibold transition-all",
                        selected
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>{item.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              {/* App Summary Panel */}
              <div className="border-line bg-background rounded-md shadow-sm border p-6">
                <div className="flex items-center gap-4">
                  <div className="border-line bg-secondary relative size-12 sm:size-14 shrink-0 overflow-hidden border p-1.5">
                    <Image
                      src="/icons/icon-192x192.png"
                      alt={siteConfig.title}
                      fill
                      sizes="56px"
                      className="object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-serif text-lg font-bold tracking-[-0.03em]">
                      {siteConfig.title}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {active.label} · {active.browser}
                    </p>
                  </div>
                </div>

                <div className="border-line mt-5 space-y-2.5 border-t pt-5">
                  {perks.map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-2.5 text-xs">
                      <Icon
                        className="text-muted-foreground size-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6">
                  {isInstalled ? (
                    <Button
                      variant="dark"
                      size="lg"
                      nativeButton={false}
                      render={<Link href="/" />}
                      className="w-full rounded-none"
                    >
                      <CheckCircle2Icon className="size-3.5" aria-hidden="true" />
                      <span>Installed — Go Home</span>
                      <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                    </Button>
                  ) : deferredPrompt ? (
                    <Button
                      type="button"
                      variant="dark"
                      size="lg"
                      disabled={isPrompting}
                      onClick={handleNativeInstall}
                      className="w-full rounded-none"
                    >
                      <DownloadIcon className="size-4" aria-hidden="true" />
                      <span>{isPrompting ? "Installing…" : "Install App"}</span>
                    </Button>
                  ) : (
                    <p className="border-line bg-secondary/60 text-muted-foreground border px-3.5 py-2.5 text-xs leading-relaxed">
                      <strong className="text-foreground font-semibold">{active.browser}:</strong>{" "}
                      {active.note}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Stacked Step Cards */}
            <div className="space-y-4 lg:col-span-8">
              <div className="flex items-baseline justify-between">
                <h2 className="font-serif text-2xl font-bold tracking-[-0.03em]">
                  How to install on {active.label}
                </h2>
                <span className="text-muted-foreground font-mono text-xs uppercase">3 steps</span>
              </div>

              <ol className="space-y-4">
                {active.steps.map((step) => {
                  const StepIcon = step.icon;
                  return (
                    <li
                      key={step.code}
                      className="border-line rounded-md shadow-sm bg-background flex items-start gap-5 border p-6"
                    >
                      <div className="bg-foreground text-background flex size-9 shrink-0 items-center justify-center font-mono text-xs font-bold">
                        {step.code}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-serif text-xl font-bold tracking-[-0.03em]">
                            {step.title}
                          </h3>
                          <span className="border-line text-muted-foreground inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] font-semibold tracking-[0.1em] uppercase">
                            <StepIcon className="size-3" aria-hidden="true" />
                            <span>{step.control}</span>
                          </span>
                        </div>
                        <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
