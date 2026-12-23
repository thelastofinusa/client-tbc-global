"use client";

import { useEffect, useState } from "react";

type PwaSplashProps = {
  name: string;
  logoSrc: string;
};

export function PwaSplash({ name, logoSrc }: PwaSplashProps) {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in window.navigator &&
        Boolean((window.navigator as { standalone?: boolean }).standalone));

    if (!isStandalone) return;

    setVisible(true);
    const fadeTimer = window.setTimeout(() => setFading(true), 450);
    const hideTimer = window.setTimeout(() => setVisible(false), 800);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-9999 flex flex-col items-center justify-center gap-4 bg-[#fffbf2] px-6 text-center transition-opacity duration-350 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <img
        src={logoSrc}
        alt=""
        width={96}
        height={96}
        className="size-24 object-contain"
      />
      <p className="font-serif text-2xl font-extrabold tracking-[-0.03em] text-[#a42024]">
        {name}
      </p>
    </div>
  );
}
