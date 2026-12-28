"use client";

import { cn } from "cn";
import { FlameIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { Skeleton } from "~/components/shadcn/skeleton";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import { urlFor } from "~/sanity/lib/image";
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
          Expressions are gathering or outreach where we live out our church
          culture together—rooted in Christ, the Word, prayer, and fellowship.
        </p>
      </div>
    </div>
  );
}

function ExpressionsSkeleton() {
  const heights = ["h-44", "h-64", "h-36", "h-56", "h-48", "h-40"];

  return (
    <section
      id="expressions"
      className="bg-secondary scroll-mt-20 py-14 md:py-20"
      aria-busy="true"
    >
      <Container>
        <ExpressionsHeader />

        <div className="mt-10 columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
          {heights.map((imgHeight) => (
            <Frame
              key={imgHeight}
              stacked
              className="break-inside-avoid rounded-2xl"
            >
              <FramePanel className="overflow-hidden rounded-[20px] p-0">
                <Skeleton className={cn("w-full rounded-none", imgHeight)} />
              </FramePanel>
              <FramePanel className="space-y-4 rounded-[20px] p-6">
                <div className="flex items-center justify-between gap-3">
                  <Skeleton className="h-4 w-8" />
                  <Skeleton className="h-4 w-16 rounded-sm" />
                </div>
                <Skeleton className="h-7 w-2/3" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              </FramePanel>
            </Frame>
          ))}
        </div>
      </Container>
    </section>
  );
}

export const Expressions = () => {
  const [expressions, setExpressions] = React.useState<ExpressionQueryResult[]>(
    [],
  );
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

  return (
    <section
      id="expressions"
      className="bg-secondary scroll-mt-20 py-14 md:py-20"
    >
      <Container>
        <ExpressionsHeader />

        {expressions.length === 0 ? (
          <Frame stacked className="mt-10 rounded-2xl">
            <FramePanel className="flex flex-col items-start gap-4 rounded-[20px] border-dashed p-8">
              <span className="bg-muted text-primary grid size-11 place-items-center rounded-[20px]">
                <FlameIcon size={20} />
              </span>
              <FrameTitle className="font-serif text-xl font-extrabold tracking-[-0.03em]">
                Our expressions are being announced
              </FrameTitle>
              <FrameDescription className="max-w-md text-sm leading-relaxed">
                Each one is a gathering where the house’s culture is lived out.
                Join us this week and be the first to hear when they open.
              </FrameDescription>
            </FramePanel>
          </Frame>
        ) : (
          <ol className="mt-10 columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
            {expressions.map((item) => {
              const imageAlt = item.image?.alt ?? item.title ?? "";
              const bannerUrl = item.image
                ? urlFor(item.image)
                    .width(
                      item.image.asset?.metadata?.dimensions?.width ?? 1600,
                    )
                    .height(
                      item.image.asset?.metadata?.dimensions?.height ?? 800,
                    )
                    .auto("format")
                    .quality(85)
                    .url()
                : null;

              return (
                <li key={item._id} className="break-inside-avoid">
                  <Frame
                    stacked
                    className="group rounded-2xl transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    {bannerUrl && (
                      <FramePanel className="bg-muted overflow-hidden rounded-[20px] p-0">
                        <Image
                          src={bannerUrl}
                          alt={imageAlt}
                          width={item.image?.asset?.metadata?.dimensions?.width}
                          height={
                            item.image?.asset?.metadata?.dimensions?.height
                          }
                          loading="lazy"
                          decoding="async"
                          className="block h-auto w-full object-cover"
                        />
                      </FramePanel>
                    )}

                    <FramePanel className="rounded-[20px] p-6">
                      <FrameTitle className="group-hover:text-primary font-serif text-2xl leading-[1.08] font-extrabold tracking-[-0.03em] transition-colors">
                        {item.title}
                      </FrameTitle>

                      {item.tagline && (
                        <FrameDescription className="mt-2.5 text-sm leading-relaxed">
                          {item.tagline}
                        </FrameDescription>
                      )}

                      {item.description && (
                        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </FramePanel>

                    {item.schedule && (
                      <FrameFooter className="text-muted-foreground flex-row items-center justify-between px-6 py-3 font-mono text-[10px] font-medium tracking-[0.12em] uppercase">
                        <span>Expression</span>
                        <span>{item.schedule}</span>
                      </FrameFooter>
                    )}
                  </Frame>
                </li>
              );
            })}
          </ol>
        )}
      </Container>
    </section>
  );
};
