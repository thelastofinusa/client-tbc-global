"use client";

import { ArrowUpRightIcon, RotateCcwIcon } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "~/components/shadcn/button";
import { BackButton } from "~/components/shared/back-button";
import { Container } from "~/components/shared/container";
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
      className="flex min-h-dvh flex-col justify-between outline-none"
    >
      <section className="my-auto py-16 md:py-24">
        <Container>
          <div className="mx-auto max-w-2xl">
            <Eyebrow label={eyebrowLabel} className="text-primary" />

            <p className="text-muted-foreground/20 mt-3 text-7xl font-extrabold tracking-[-0.06em] select-none sm:text-8xl md:text-9xl">
              {displayCode}
            </p>

            <h1 className="-mt-4 font-serif text-3xl font-extrabold tracking-[-0.04em] sm:-mt-6 sm:text-5xl">
              Something went wrong on our side.
            </h1>

            <p className="text-muted-foreground mt-4 max-w-xl text-sm leading-relaxed sm:text-base">
              An unexpected error interrupted this page. You can try again, head
              back where you came from, or check our gathering times in Kudenda,
              Kaduna.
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

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button type="button" size="lg" onClick={() => retry()}>
                <RotateCcwIcon className="size-4" aria-hidden="true" />
                Try again
              </Button>

              <BackButton fallbackHref="/" label="Take Me Back" />

              <Button
                variant="outline"
                size="lg"
                nativeButton={false}
                render={<Link href="/services" />}
              >
                <span>Service &amp; Visit Times</span>
                <ArrowUpRightIcon aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
