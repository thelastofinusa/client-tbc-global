"use client";

import { Loader, MapPinIcon } from "lucide-react";
import * as React from "react";
import { siteConfig } from "~/config/site.config";

type MapEmbedProps = {
  className?: string;
  /** Match the surrounding surface: "dark" for navy/footer, "light" for card/body */
  variant?: "dark" | "light";
  /** Tighter spacing for smaller slots like footer columns */
  compact?: boolean;
};

/**
 * Google Maps is heavy, so it only loads when someone asks for it. Without
 * this, every page on the site downloads the map even if nobody looks at it.
 */
export function MapEmbed({ className, variant = "dark", compact = false }: MapEmbedProps) {
  const [loaded, setLoaded] = React.useState(false);
  const [iframeReady, setIframeReady] = React.useState(false);

  const isDark = variant === "dark";

  if (loaded) {
    return (
      <div className={`relative size-full overflow-hidden ${isDark ? "bg-navy" : "bg-muted"}`}>
        {!iframeReady && (
          <div
            className={`absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 ${
              isDark ? "bg-navy text-white/75" : "bg-muted text-muted-foreground"
            }`}
          >
            <Loader
              size={18}
              className={isDark ? "text-accent animate-spin" : "text-primary animate-spin"}
              aria-hidden="true"
            />
            <span className="font-mono text-[10px] font-bold tracking-[0.18em] uppercase">
              Loading map
            </span>
          </div>
        )}
        <iframe
          title={`${siteConfig.title} location on Google Maps`}
          src={siteConfig.map.embed}
          loading="lazy"
          onLoad={() => setIframeReady(true)}
          referrerPolicy="no-referrer-when-downgrade"
          className={className ?? "size-full border-0"}
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setLoaded(true)}
      className={`group relative flex size-full cursor-pointer items-center justify-center overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${
        isDark
          ? "bg-navy text-white hover:bg-navy/95 focus-visible:ring-accent"
          : "bg-card text-foreground hover:bg-muted/40 focus-visible:ring-primary"
      } ${compact ? "p-4" : "p-6"}`}
    >
      {/* Subtle dotted matrix backdrop */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isDark
            ? "bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:18px_18px]"
            : "bg-[radial-gradient(rgba(0,0,0,0.1)_1px,transparent_1px)] bg-[size:18px_18px]"
        }`}
      />

      {/* Centered crosshair hairlines */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 ${
          isDark ? "bg-white/10" : "bg-border"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 ${
          isDark ? "bg-white/10" : "bg-border"
        }`}
      />

      {/* Crisp solid pin chip + label */}
      <div
        className={`relative flex items-center gap-2.5 rounded-sm border px-4 py-2.5 transition-transform duration-200 group-hover:scale-[1.03] ${
          isDark
            ? "border-white/20 bg-navy shadow-[3px_3px_0_rgba(255,255,255,0.12)]"
            : "border-border bg-background shadow-[3px_3px_0_var(--border)]"
        }`}
      >
        <span
          className={`flex size-6 shrink-0 items-center justify-center rounded-sm ${
            isDark ? "bg-accent text-navy" : "bg-primary text-primary-foreground"
          }`}
        >
          <MapPinIcon size={13} aria-hidden="true" />
        </span>

        <span className="font-mono text-[11px] font-bold tracking-[0.14em] uppercase">
          {compact ? "Load map" : "Show map"}
        </span>
      </div>
    </button>
  );
}
