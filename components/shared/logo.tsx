"use client";

import { cn } from "cn";
import { Image } from "keltra/image/next";
import type { Route } from "next";
import Link from "next/link";
import type React from "react";
import { siteConfig } from "~/config/site.config";
import { type ToggleId, useToggle } from "../providers/toggle";

type LogoTone = "black" | "white" | "original";

export const LogoComponent: React.FC<{
  className?: string;
  path?: Route;
  toggleId?: ToggleId;
  imgSize?: number;
  tone?: LogoTone;
  /** @deprecated Use `tone="black"` or `tone="original"` instead. */
  grayscale?: boolean;
}> = ({ path = "/", className, toggleId = "menu", imgSize = 38, tone, grayscale = true }) => {
  const { close } = useToggle(toggleId);
  const prefix = siteConfig.title.replace(/\s*Global Ministries$/i, "").trim();
  const suffix = siteConfig.title.endsWith("Global Ministries") ? "Global Ministries" : "";

  const resolvedTone: LogoTone = tone ?? (grayscale ? "black" : "original");

  const toneClass =
    resolvedTone === "black"
      ? "brightness-0"
      : resolvedTone === "white"
        ? "brightness-0 invert"
        : undefined;

  return (
    <Link
      href={path}
      onClick={close}
      className={cn("flex items-center gap-2 text-[13px] sm:text-sm", className)}
    >
      <Image
        src="/icons/favicon-32x32.png"
        alt={siteConfig.title}
        width={imgSize}
        height={imgSize}
        preload
        quality={100}
        className={cn("object-contain", toneClass)}
        style={{
          width: `${imgSize}px`,
          height: `${imgSize}px`,
        }}
      />
      <p className="flex flex-col leading-4 font-medium">
        {suffix ? (
          <>
            <span className="origin-left scale-[80%]">{prefix}</span>
            <span>{suffix}</span>
          </>
        ) : (
          <span>{siteConfig.title}</span>
        )}
      </p>
    </Link>
  );
};
