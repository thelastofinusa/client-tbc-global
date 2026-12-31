"use client";

import { HomeIcon, RotateCcwIcon } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Frame, FrameFooter, FramePanel } from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { Eyebrow } from "~/components/shared/eyebrow";

type ErrorDetails = {
  message?: unknown;
  digest?: unknown;
  code?: unknown;
  status?: unknown;
};

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Unexpected application error:", error);
  }, [error]);

  const isDev = process.env.NODE_ENV === "development";
  const errorObj =
    error && typeof error === "object" ? (error as ErrorDetails) : null;

  const digest = typeof errorObj?.digest === "string" ? errorObj.digest : null;

  const code =
    typeof errorObj?.status === "number"
      ? String(errorObj.status)
      : typeof errorObj?.code === "string" || typeof errorObj?.code === "number"
        ? String(errorObj.code)
        : null;

  const devMessage =
    isDev && typeof errorObj?.message === "string" ? errorObj.message : null;

  const displayCode = code ?? (isDev ? "ERR" : "500");
  const eyebrowLabel = code ? `Error ${code}` : "Error 500";

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="bg-background flex min-h-svh flex-col items-center justify-center px-5 py-16 outline-none"
    >
      <div className="w-full max-w-2xl">
        <Frame stacked className="rounded-2xl">
          <FramePanel className="rounded-[20px] p-6 sm:p-10">
            <Eyebrow label={eyebrowLabel} className="text-primary" />
            <p className="text-muted-foreground/20 mt-2 text-7xl font-extrabold tracking-[-0.06em] select-none sm:text-8xl">
              {displayCode}
            </p>
            <h1 className="-mt-3 font-serif text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
              Something went wrong on our side.
            </h1>
            <p className="text-muted-foreground mt-3 max-w-lg text-sm leading-relaxed sm:text-base">
              An unexpected error interrupted this page. You can try again, and
              if the problem continues, head back home while we look into it.
            </p>

            {devMessage && (
              <pre className="bg-muted/60 text-foreground mt-4 overflow-x-auto rounded-lg border p-3 font-mono text-xs">
                {devMessage}
              </pre>
            )}

            {digest && (
              <p className="text-muted-foreground mt-3 font-mono text-[11px]">
                Reference: {digest}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button type="button" size="lg" onClick={() => retry()}>
                <RotateCcwIcon className="size-4" aria-hidden="true" />
                Try again
              </Button>
              <Button
                variant="outline"
                size="lg"
                nativeButton={false}
                render={<Link href="/" />}
              >
                <HomeIcon className="size-4" aria-hidden="true" />
                Back to home
              </Button>
            </div>
          </FramePanel>
          <FrameFooter className="px-6 py-3 text-center font-mono text-[10px] tracking-[0.12em] uppercase sm:px-10">
            Living Flames · Kudenda, Kaduna
          </FrameFooter>
        </Frame>
      </div>
    </main>
  );
}
