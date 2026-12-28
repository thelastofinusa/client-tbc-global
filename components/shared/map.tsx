"use client";

import { cn } from "cn";
import { Loader } from "lucide-react";
import * as React from "react";
import { RiMapPinRangeLine } from "react-icons/ri";
import { Frame, FrameFooter, FramePanel } from "~/components/reui/frame";
import { siteConfig } from "~/config/site.config";
import { buttonVariants } from "../shadcn/button";

type MapEmbedProps = {
  className?: string;
  frameClassName?: string;
  panelClassName?: string;
  footerClassName?: string;
  /** Optional content rendered inside the frame's footer */
  footer?: React.ReactNode;
  /** Tighter spacing for smaller slots like footer columns */
  compact?: boolean;
  shouldLoad?: boolean;
  size?:
    | "default"
    | "xs"
    | "sm"
    | "lg"
    | "icon"
    | "icon-xs"
    | "icon-sm"
    | "icon-lg"
    | null
    | undefined;
};

/**
 * Google Maps is heavy, so it only loads when someone asks for it. Without
 * this, every page on the site downloads the map even if nobody looks at it.
 */
export function MapEmbed({
  className,
  frameClassName,
  panelClassName,
  footerClassName,
  footer,
  compact = false,
  shouldLoad = false,
  size = "default",
}: MapEmbedProps) {
  const [loaded, setLoaded] = React.useState(shouldLoad);
  const [iframeReady, setIframeReady] = React.useState(false);

  return (
    <Frame
      stacked={Boolean(footer)}
      variant="default"
      className={cn("size-full rounded-2xl", frameClassName)}
    >
      <FramePanel
        className={cn(
          "relative size-full flex-1 overflow-hidden rounded-[20px] p-0",
          panelClassName,
        )}
      >
        {loaded ? (
          <>
            {!iframeReady && (
              <div className="bg-muted text-muted-foreground absolute inset-0 z-10 flex flex-col items-center justify-center gap-1">
                <Loader size={18} className="animate-spin" aria-hidden="true" />
                <span className="text-[11px] font-semibold">Loading Map</span>
              </div>
            )}
            <iframe
              title={`${siteConfig.title} location on Google Maps`}
              src={siteConfig.map.embed}
              loading="lazy"
              onLoad={() => setIframeReady(true)}
              referrerPolicy="no-referrer-when-downgrade"
              className={cn("size-full border-0", className)}
            />
          </>
        ) : (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="group bg-card text-foreground hover:bg-muted/60 focus-visible:ring-ring relative flex size-full cursor-pointer items-center justify-center overflow-hidden transition-colors focus-visible:ring-0 focus-visible:outline-none focus-visible:ring-inset"
          >
            {/* Subtle dotted matrix backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[size:18px_18px] bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] opacity-75"
            />

            {/* Centered crosshair hairlines */}
            <span
              aria-hidden="true"
              className="bg-border pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2"
            />
            <span
              aria-hidden="true"
              className="bg-border pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2"
            />

            {/* Floating trigger chip */}
            <div className="bg-card relative z-10 rounded-md p-px">
              <div
                className={cn(
                  buttonVariants({ variant: "dark", size: size }),
                  "gap-2 text-[11px] font-semibold",
                )}
              >
                <RiMapPinRangeLine className="size-3.5" aria-hidden="true" />
                <span>{compact ? "Load Map" : "Show map"}</span>
              </div>
            </div>
          </button>
        )}
      </FramePanel>

      {footer && (
        <FrameFooter
          className={cn(
            "text-muted-foreground flex-row items-center justify-between px-5 py-3 text-[9px] font-medium tracking-[0.14em] uppercase sm:px-6",
            footerClassName,
          )}
        >
          {footer}
        </FrameFooter>
      )}
    </Frame>
  );
}
