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
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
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
        description:
          "Tap the Share icon located at the bottom center of Safari.",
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
        description:
          "Tap Add in the top-right corner to place the icon on your home screen.",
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
        description:
          "Tap the three-dot menu icon in the top-right corner of Chrome.",
        control: "⋮ Menu",
        icon: MoreVerticalIcon,
      },
      {
        code: "02",
        title: "Select Install app",
        description:
          "Choose Install app or Add to Home screen from the dropdown list.",
        control: "Install app",
        icon: SmartphoneIcon,
      },
      {
        code: "03",
        title: "Confirm installation",
        description:
          "Tap Install in the prompt. The app will appear in your app drawer.",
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
        description:
          "Look for the install icon on the right side of your browser's address bar.",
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
        description:
          "Click Install to pin it to your dock, taskbar, or applications folder.",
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
  const [deferredPrompt, setDeferredPrompt] =
    React.useState<BeforeInstallPromptEvent | null>(null);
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
    <section aria-label="Install app" className="w-full divide-y">
      <QuickHero
        eyebrow="Get the App"
        title={`Take ${siteConfig.slogan} to your home screen.`}
        description={`Pin ${siteConfig.title} to your home screen for faster launches, and a clean full-screen experience—no app store required.`}
      />

      <div className="bg-secondary flex-1">
        <Container size="lg" className="py-14 md:py-24">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
            {/* Left Column: Device Selector Pills + App Summary Frame */}
            <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
              <Frame className="rounded-2xl">
                <FramePanel className="rounded-[20px] p-1.5">
                  <div
                    role="tablist"
                    aria-label="Choose your device"
                    className="grid grid-cols-3 gap-1"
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
                            "flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-all",
                            selected
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          )}
                        >
                          <Icon
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item.shortLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </FramePanel>
              </Frame>

              <Frame stacked className="rounded-2xl">
                <FramePanel className="rounded-[20px] p-6">
                  <FrameHeader className="flex-row items-center gap-4 p-0">
                    <div className="border-border bg-secondary relative size-12 shrink-0 overflow-hidden rounded-lg border p-1.5 sm:size-14">
                      <Image
                        src="/icons/icon-192x192.png"
                        alt={siteConfig.title}
                        fill
                        sizes="56px"
                        className="object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <FrameTitle className="truncate font-serif text-lg font-bold tracking-[-0.03em]">
                        {siteConfig.title}
                      </FrameTitle>
                      <FrameDescription className="text-xs">
                        {active.label} · {active.browser}
                      </FrameDescription>
                    </div>
                  </FrameHeader>

                  <div className="border-border mt-5 space-y-2.5 border-t pt-5">
                    {perks.map(({ icon: Icon, label }) => (
                      <div
                        key={label}
                        className="flex items-center gap-2.5 text-xs"
                      >
                        <Icon
                          className="text-primary size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-foreground/90 font-medium">
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6">
                    {isInstalled ? (
                      <Button
                        size="lg"
                        nativeButton={false}
                        render={<Link href="/" />}
                        className="w-full"
                      >
                        <CheckCircle2Icon
                          className="size-4"
                          aria-hidden="true"
                        />
                        <span>Installed — Go Home</span>
                        <ArrowRightIcon className="size-4" aria-hidden="true" />
                      </Button>
                    ) : deferredPrompt ? (
                      <Button
                        type="button"
                        size="lg"
                        disabled={isPrompting}
                        onClick={handleNativeInstall}
                        className="w-full"
                      >
                        <DownloadIcon className="size-4" aria-hidden="true" />
                        <span>
                          {isPrompting ? "Installing…" : "Install App"}
                        </span>
                      </Button>
                    ) : (
                      <p className="border-border bg-muted/60 text-muted-foreground rounded-lg border px-3.5 py-3 text-xs leading-relaxed">
                        <strong className="text-foreground font-semibold">
                          {active.browser}:
                        </strong>{" "}
                        {active.note}
                      </p>
                    )}
                  </div>
                </FramePanel>

                <FrameFooter className="text-muted-foreground flex-row items-center justify-between px-6 py-3 font-mono text-[10px] font-medium tracking-[0.12em] uppercase">
                  <span>Progressive Web App</span>
                  <span>No store needed</span>
                </FrameFooter>
              </Frame>
            </div>

            {/* Right Column: Stacked Step Frame */}
            <div className="lg:col-span-8">
              <Frame stacked className="rounded-2xl">
                <FramePanel className="rounded-[20px] p-6 sm:p-8">
                  <FrameHeader className="border-border flex-row items-baseline justify-between gap-4 border-b p-0 pb-5">
                    <FrameTitle className="font-serif text-2xl font-bold tracking-[-0.03em]">
                      How to install on {active.label}
                    </FrameTitle>
                    <span className="text-muted-foreground shrink-0 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                      {active.steps.length} steps
                    </span>
                  </FrameHeader>

                  <ol className="divide-border mt-2 divide-y">
                    {active.steps.map((step) => {
                      const StepIcon = step.icon;
                      return (
                        <li
                          key={step.code}
                          className="flex items-start gap-5 py-6 first:pt-5 last:pb-1"
                        >
                          <div className="bg-primary text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold">
                            {step.code}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="font-serif text-xl font-bold tracking-[-0.03em]">
                                {step.title}
                              </h3>
                              <span className="border-border bg-muted text-muted-foreground inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase">
                                <StepIcon
                                  className="text-primary size-3"
                                  aria-hidden="true"
                                />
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
                </FramePanel>

                <FrameFooter className="text-muted-foreground flex-row items-center justify-between px-6 py-3.5 font-mono text-[10px] font-medium tracking-[0.12em] uppercase sm:px-8">
                  <span>{active.label} Guide</span>
                  <span>{active.browser}</span>
                </FrameFooter>
              </Frame>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
