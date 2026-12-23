/** biome-ignore-all lint/a11y/useAnchorContent: <explanation> */
/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
"use client";

import { cn } from "cn";
import { ArrowUpRightIcon, FlameIcon } from "lucide-react";
import Link from "next/link";
import React from "react";
import { Button } from "~/components/shadcn/button";
import { Skeleton } from "~/components/shadcn/skeleton";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import type { ExpressionQueryResult } from "~/sanity/queries/expressions.query";

function ExpressionsHeader() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-12">
      <div className="max-w-md">
        <Eyebrow label="Expressions" className="text-primary" />
        <h2 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
          Where the culture of the house is lived
        </h2>
      </div>

      <div className="flex flex-col items-start gap-4 lg:pb-1">
        <p className="text-muted-foreground text-sm leading-[1.75] sm:text-base">
          Expressions are gathering or outreach where we live out our church culture together—rooted
          in Christ, the Word, prayer, and fellowship.
        </p>
      </div>
    </div>
  );
}

function ExpressionsSkeleton() {
  const heights = ["h-44", "h-64", "h-36", "h-56", "h-48", "h-40"];

  return (
    <section id="expressions" className="bg-secondary scroll-mt-20 py-14 md:py-20" aria-busy="true">
      <Container>
        <ExpressionsHeader />

        <div className="mt-10 columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
          {heights.map((imgHeight, i) => {
            const isLast = i === heights.length - 1;
            return (
              <div
                key={i}
                className={cn(
                  "break-inside-avoid rounded-sm border p-6",
                  isLast ? "bg-navy border-navy" : "border-line bg-card",
                )}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <Skeleton noPulse className="bg-secondary h-4 w-8" />
                    <Skeleton noPulse className="bg-secondary h-4 w-16 rounded-sm" />
                  </div>
                  <Skeleton noPulse className="bg-secondary h-7 w-2/3" />
                  <div className="space-y-2">
                    <Skeleton noPulse className="bg-secondary h-4 w-full" />
                    <Skeleton noPulse className="bg-secondary h-4 w-5/6" />
                  </div>
                  {!isLast && (
                    <Skeleton noPulse className={cn("bg-secondary w-full rounded-sm", imgHeight)} />
                  )}
                  {isLast && <Skeleton noPulse className="bg-secondary h-10 w-40 rounded-sm" />}
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export const Expressions = () => {
  const [expressions, setExpressions] = React.useState<ExpressionQueryResult[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;

    fetch("/api/expressions", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ expressions?: ExpressionQueryResult[] }>;
      })
      .then((data) => {
        if (!active) return;
        setExpressions(data.expressions ?? []);
      })
      .catch(() => {
        if (!active) return;
        setExpressions([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <ExpressionsSkeleton />;

  const lastIndex = expressions.length - 1;

  return (
    <section id="expressions" className="bg-secondary scroll-mt-20 py-14 md:py-20">
      <Container>
        <ExpressionsHeader />

        {expressions.length === 0 ? (
          <div className="border-line bg-card mt-10 flex flex-col items-start gap-4 rounded-sm border border-dashed p-8">
            <span className="bg-muted text-primary grid size-11 place-items-center rounded-sm">
              <FlameIcon size={20} />
            </span>
            <h3 className="font-serif text-xl font-extrabold tracking-[-0.03em]">
              Our expressions are being announced
            </h3>
            <p className="text-muted-foreground max-w-md text-sm leading-relaxed">
              Each one is a gathering where the house’s culture is lived out. Join us this week and
              be the first to hear when they open.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button variant="red" nativeButton={false} render={<a href="#services" />}>
                <span>See the weekly schedule</span>
              </Button>
              <Button
                variant="brand-outline"
                nativeButton={false}
                render={<Link href="/sign-up" />}
              >
                <span>Join the family</span>
              </Button>
            </div>
          </div>
        ) : (
          <ol className="mt-10 columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
            {expressions.map((item, index) => {
              const isLast = index === lastIndex;
              const imageUrl = item.image?.asset?.url;
              const imageAlt = item.image?.alt ?? item.title;

              return (
                <li
                  key={item._id}
                  className={cn(
                    "group break-inside-avoid overflow-hidden rounded-sm border transition-all duration-200",
                    isLast
                      ? "bg-navy border-navy text-white shadow-[4px_4px_0_0_var(--color-primary)]"
                      : "border-line bg-card hover:border-foreground hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_var(--color-foreground)]",
                  )}
                >
                  {imageUrl && !isLast && (
                    // biome-ignore lint/performance/noImgElement: Sanity CDN image
                    <img
                      src={imageUrl}
                      alt={imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="border-line block h-auto w-full border-b object-cover"
                    />
                  )}

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={cn(
                          "font-mono text-xs font-bold tracking-[0.2em]",
                          isLast ? "text-accent" : "text-primary",
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      {item.schedule && (
                        <span
                          className={cn(
                            "rounded-sm border px-2 py-0.5 text-[9px] font-bold tracking-[0.18em] uppercase",
                            isLast
                              ? "border-white/20 bg-white/10 text-white"
                              : "border-line bg-background text-muted-foreground",
                          )}
                        >
                          {item.schedule}
                        </span>
                      )}
                    </div>

                    <h3
                      className={cn(
                        "mt-5 font-serif font-extrabold tracking-[-0.03em]",
                        isLast
                          ? "text-3xl leading-[1.05] text-white"
                          : "group-hover:text-primary text-2xl leading-[1.08] transition-colors",
                      )}
                    >
                      {item.title}
                    </h3>

                    {item.tagline && (
                      <p
                        className={cn(
                          "mt-2.5 text-sm leading-relaxed",
                          isLast ? "text-white/75" : "text-muted-foreground",
                        )}
                      >
                        {item.tagline}
                      </p>
                    )}

                    {item.description && (
                      <p
                        className={cn(
                          "mt-2 text-sm leading-relaxed",
                          isLast ? "text-white/70" : "text-muted-foreground",
                        )}
                      >
                        {item.description}
                      </p>
                    )}

                    {isLast && (
                      <div className="mt-6">
                        <Button
                          variant="red"
                          nativeButton={false}
                          render={<Link href="#services" />}
                        >
                          <span>See the schedule</span>
                          <ArrowUpRightIcon size={15} />
                        </Button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </Container>
    </section>
  );
};
