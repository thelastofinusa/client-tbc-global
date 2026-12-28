"use client";

import { CheckIcon, RefreshCwIcon, XIcon } from "lucide-react";
import * as React from "react";
import { Button } from "~/components/shadcn/button";

interface ReleaseInfo {
  version: string;
  highlights: string[];
}

interface PwaUpdateBannerProps {
  /** Set to true temporarily to preview the banner in dev */
  preview?: boolean;
  /** Optional: preview the "Installed" notice instead of the update card */
  previewInstalled?: boolean;
}

const PREVIEW_RELEASE: ReleaseInfo = {
  version: "2.0.0",
  highlights: [
    "Updated church story and mission statements",
    "Refined monochrome app install drawer",
    "Improved mobile hero layout",
  ],
};

const INSTALLED_NOTICE_KEY = "tbcg-pwa-installed-noticed";

export function PwaUpdateBanner({
  preview = false,
  previewInstalled = false,
}: PwaUpdateBannerProps) {
  const [waitingWorker, setWaitingWorker] =
    React.useState<ServiceWorker | null>(null);
  const [release, setRelease] = React.useState<ReleaseInfo | null>(
    preview ? PREVIEW_RELEASE : null,
  );
  const [dismissed, setDismissed] = React.useState(false);
  const [showInstalledNotice, setShowInstalledNotice] =
    React.useState(previewInstalled);

  const loadReleaseNotes = React.useCallback(async () => {
    try {
      const res = await fetch("/release.json", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as ReleaseInfo;
      setRelease(data);
    } catch {
      // Silently ignore if offline
    }
  }, []);

  React.useEffect(() => {
    if (preview) {
      loadReleaseNotes();
      return;
    }

    if (typeof window === "undefined") return;

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);

    const onAppInstalled = () => {
      try {
        sessionStorage.setItem(INSTALLED_NOTICE_KEY, "1");
      } catch {
        // Ignore storage errors
      }
      setShowInstalledNotice(true);
    };

    window.addEventListener("appinstalled", onAppInstalled);

    if (isStandalone) {
      try {
        if (!sessionStorage.getItem(INSTALLED_NOTICE_KEY)) {
          sessionStorage.setItem(INSTALLED_NOTICE_KEY, "1");
          setShowInstalledNotice(true);
        }
      } catch {
        // Ignore storage errors
      }
    }

    if (!("serviceWorker" in navigator)) {
      return () => window.removeEventListener("appinstalled", onAppInstalled);
    }

    let refreshing = false;
    const onControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      onControllerChange,
    );

    const registerAndWatch = async () => {
      const registration = await navigator.serviceWorker.register("/sw.js");

      if (registration.waiting) {
        setWaitingWorker(registration.waiting);
        loadReleaseNotes();
      }

      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing;
        if (!newWorker) return;

        newWorker.addEventListener("statechange", () => {
          if (
            newWorker.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            setWaitingWorker(newWorker);
            setDismissed(false);
            loadReleaseNotes();
          }
        });
      });

      const checkUpdate = () => registration.update().catch(() => {});
      const interval = window.setInterval(checkUpdate, 30 * 60 * 1000);
      const onVisibilityChange = () => {
        if (document.visibilityState === "visible") checkUpdate();
      };
      document.addEventListener("visibilitychange", onVisibilityChange);

      return () => {
        window.clearInterval(interval);
        document.removeEventListener("visibilitychange", onVisibilityChange);
      };
    };

    let cleanupWatch: (() => void) | undefined;
    registerAndWatch().then((fn) => {
      cleanupWatch = fn;
    });

    return () => {
      window.removeEventListener("appinstalled", onAppInstalled);
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange,
      );
      cleanupWatch?.();
    };
  }, [preview, loadReleaseNotes]);

  // Auto-dismiss the installed notice after 5s so it stays unobtrusive
  React.useEffect(() => {
    if (!showInstalledNotice || waitingWorker || preview) return;
    const timer = window.setTimeout(() => {
      setShowInstalledNotice(false);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [showInstalledNotice, waitingWorker, preview]);

  if (dismissed) return null;

  const hasUpdate = Boolean(waitingWorker || (preview && !previewInstalled));

  if (!hasUpdate && !showInstalledNotice) return null;

  const handleUpdate = () => {
    if (preview) {
      window.location.reload();
      return;
    }
    waitingWorker?.postMessage({ type: "SKIP_WAITING" });
  };

  if (!hasUpdate && showInstalledNotice) {
    return (
      <aside
        aria-label="App installed"
        className="border-line bg-background text-foreground fixed bottom-[max(4rem,calc(env(safe-area-inset-bottom)+3.25rem))] left-4 z-50 flex w-[min(22rem,calc(100vw-2rem))] items-center justify-between gap-3 rounded-none border px-3.5 py-2.5 shadow-[4px_4px_0_0_var(--color-foreground)] sm:bottom-5 sm:left-5"
      >
        <div className="flex min-w-0 items-center gap-2">
          <CheckIcon className="size-3.5 shrink-0" aria-hidden="true" />
          <p className="truncate text-[10px] font-bold tracking-[0.16em] uppercase">
            App Installed · Ready Offline
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon-xs"
          aria-label="Dismiss installed notice"
          onClick={() => setShowInstalledNotice(false)}
          className="rounded-none"
        >
          <XIcon className="size-3.5" />
        </Button>
      </aside>
    );
  }

  return (
    <aside
      aria-label="App update available"
      className="border-line bg-background text-foreground fixed bottom-[max(4rem,calc(env(safe-area-inset-bottom)+3.25rem))] left-4 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-none border shadow-[4px_4px_0_0_var(--color-foreground)] sm:bottom-5 sm:left-5"
    >
      <div className="border-line flex items-center justify-between gap-2 border-b px-3.5 py-2.5">
        <p className="text-[10px] font-bold tracking-[0.18em] uppercase">
          Update Available {release?.version ? `· v${release.version}` : ""}
        </p>
        <Button
          type="button"
          variant="outline"
          size="icon-xs"
          aria-label="Dismiss update banner"
          onClick={() => setDismissed(true)}
          className="rounded-none"
        >
          <XIcon className="size-3.5" />
        </Button>
      </div>

      <div className="px-3.5 py-3">
        {release?.highlights && release.highlights.length > 0 ? (
          <ul className="text-muted-foreground space-y-1.5 text-xs leading-snug">
            {release.highlights.slice(0, 3).map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span
                  className="bg-foreground mt-1.5 size-1 shrink-0"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-xs leading-snug">
            A new version of the app is ready to load.
          </p>
        )}

        <Button
          type="button"
          variant="dark"
          onClick={handleUpdate}
          className="mt-3 w-full rounded-none"
        >
          <RefreshCwIcon className="size-3.5" aria-hidden="true" />
          <span>Refresh to Update</span>
        </Button>
      </div>
    </aside>
  );
}
