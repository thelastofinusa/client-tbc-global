/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
"use client";

import { cn } from "cn";
import { ChevronRightIcon, ClockIcon } from "lucide-react";
import Link from "next/link";
import React from "react";
import { RiMapPinRangeLine } from "react-icons/ri";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import type { ServiceQueryResult } from "~/sanity/queries/service.query";

const DEFAULT_LOCATION = "Kudenda, Kaduna";

const WEEKDAY_SHORT: Record<string, string> = {
  monday: "MON",
  tuesday: "TUE",
  wednesday: "WED",
  thursday: "THU",
  friday: "FRI",
  saturday: "SAT",
  sunday: "SUN",
};

function formatTime12h(time?: string): string {
  if (!time) return "Time TBA";
  const [hourStr, minuteStr] = time.split(":");
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return time;

  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

function getBadgeLabel(service: ServiceQueryResult): string {
  if (service.weekday) {
    return (
      WEEKDAY_SHORT[service.weekday] ??
      service.weekday.slice(0, 3).toUpperCase()
    );
  }
  return "WK";
}

function getTimeLabel(service: ServiceQueryResult): string {
  if (!service.startTime) return "Time TBA";
  const start = formatTime12h(service.startTime);
  return service.endTime
    ? `${start} – ${formatTime12h(service.endTime)}`
    : start;
}

function ServicesHeroIntro() {
  return (
    <div className="flex flex-col items-start md:sticky md:top-32">
      <Eyebrow lineClass="bg-primary" label="Gather with us" />

      <h2 className="mt-5 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
        Many moments,
        <br />
        one open door.
      </h2>

      <p className="text-muted-foreground mt-5 max-w-md text-sm leading-[1.75] sm:text-[15px]">
        Come as you are. Whether it’s your first time or your hundredth, there’s
        a seat and a warm welcome waiting for you.
      </p>

      <Button
        size="lg"
        className="mt-8"
        nativeButton={false}
        render={<Link href="/services" />}
      >
        <span>Plan your visit</span>
        <ChevronRightIcon size={16} />
      </Button>
    </div>
  );
}

function GatheringsSkeleton() {
  return (
    <Frame variant="inverse" dense className="rounded-2xl">
      <ol className="divide-border divide-y">
        {Array.from({ length: 3 }).map((_, i) => (
          <li key={i}>
            <FramePanel className="flex flex-col gap-4 rounded-none border-0 px-5 py-5 shadow-none sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-center gap-4">
                <div className="bg-muted h-12 w-12 shrink-0 rounded-full motion-safe:animate-pulse" />
                <div className="space-y-2">
                  <div className="bg-muted h-5 w-44 rounded-md motion-safe:animate-pulse" />
                  <div className="bg-muted h-3.5 w-28 rounded-md motion-safe:animate-pulse" />
                </div>
              </div>
              <div className="bg-muted hidden h-5 w-28 rounded-md motion-safe:animate-pulse sm:block" />
            </FramePanel>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

export const ServicesHeroComponent = () => {
  const [services, setServices] = React.useState<ServiceQueryResult[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;

    fetch("/api/services", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ services?: ServiceQueryResult[] }>;
      })
      .then((data) => {
        if (!active) return;
        const activeServices = (data.services ?? []).filter(
          (s) => s.isActive !== false,
        );
        setServices(activeServices);
      })
      .catch(() => {
        if (!active) return;
        setServices([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const hasFeatured = services.some((s) => s.featured);

  const gatherings = services.map((s, index) => ({
    id: s._id,
    badge: getBadgeLabel(s),
    kindLabel: s.expression?.title ?? "Weekly",
    title: s.title,
    time: getTimeLabel(s),
    location: s.location?.name || DEFAULT_LOCATION,
    highlight: Boolean(s.featured) || (index === 0 && !hasFeatured),
  }));

  return (
    <section aria-label="Services" className="flex-1 overflow-x-clip">
      <Container className="py-16 md:py-24">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[0.9fr_1.35fr] md:items-start md:gap-x-14">
          <ServicesHeroIntro />

          <div suppressHydrationWarning>
            {loading ? (
              <GatheringsSkeleton />
            ) : gatherings.length === 0 ? (
              <Frame variant="inverse" spacing="lg" className="rounded-2xl">
                <FramePanel className="rounded-[20px] border-dashed py-10 text-center">
                  <FrameDescription>
                    Our schedule is being updated. Check back shortly.
                  </FrameDescription>
                </FramePanel>
              </Frame>
            ) : (
              <Frame
                variant="inverse"
                stacked
                spacing="default"
                className="rounded-2xl shadow-sm"
              >
                <FramePanel className="overflow-hidden rounded-[20px] p-0">
                  <ol className="divide-border divide-y">
                    {gatherings.map(
                      (
                        {
                          id,
                          badge,
                          kindLabel,
                          title,
                          time,
                          location,
                          highlight,
                        },
                        index,
                      ) => (
                        <li
                          key={`${id}-${title}-${index}`}
                          className={cn(
                            "group relative flex flex-col gap-4 px-5 py-5 transition-colors duration-150 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5",
                            highlight
                              ? "bg-primary text-primary-foreground"
                              : "bg-card hover:bg-muted/40",
                          )}
                        >
                          <div className="flex items-start gap-4 sm:items-center sm:gap-5">
                            <div
                              className={cn(
                                "flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full border font-mono",
                                highlight
                                  ? "border-primary-foreground/30 bg-primary-foreground/12 text-primary-foreground"
                                  : "border-border bg-muted/60 text-foreground",
                              )}
                            >
                              <span className="text-[10px] font-bold tracking-[0.12em]">
                                {badge}
                              </span>
                              <span
                                className={cn(
                                  "text-[8px] tracking-[0.1em] uppercase",
                                  highlight
                                    ? "text-primary-foreground/80"
                                    : "text-muted-foreground",
                                )}
                              >
                                {highlight ? "Main" : kindLabel.slice(0, 5)}
                              </span>
                            </div>

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <FrameTitle
                                  className={cn(
                                    "font-serif text-lg leading-tight font-extrabold tracking-[-0.03em] sm:text-xl",
                                    highlight && "text-primary-foreground",
                                  )}
                                >
                                  {title}
                                </FrameTitle>
                                {highlight && (
                                  <span className="border-primary-foreground/30 bg-primary-foreground/15 text-primary-foreground rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.12em] uppercase">
                                    Featured
                                  </span>
                                )}
                              </div>

                              <FrameDescription
                                className={cn(
                                  "mt-1 flex items-center gap-1.5 text-xs",
                                  highlight && "text-primary-foreground/80",
                                )}
                              >
                                <RiMapPinRangeLine
                                  size={13}
                                  className={cn(
                                    "shrink-0",
                                    highlight
                                      ? "text-primary-foreground"
                                      : "text-primary",
                                  )}
                                  aria-hidden="true"
                                />
                                <span className="truncate">{location}</span>
                              </FrameDescription>
                            </div>
                          </div>

                          <div
                            className={cn(
                              "flex items-center justify-between border-t pt-3 sm:border-t-0 sm:pt-0 sm:text-right",
                              highlight
                                ? "border-primary-foreground/20"
                                : "border-border/70",
                            )}
                          >
                            <span
                              className={cn(
                                "font-mono text-[10px] tracking-[0.14em] uppercase sm:hidden",
                                highlight
                                  ? "text-primary-foreground/75"
                                  : "text-muted-foreground",
                              )}
                            >
                              Time
                            </span>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-[0.04em] whitespace-nowrap",
                                highlight
                                  ? "text-primary-foreground"
                                  : "text-foreground",
                              )}
                            >
                              <ClockIcon
                                size={13}
                                className={cn(
                                  "shrink-0",
                                  highlight
                                    ? "text-primary-foreground/80"
                                    : "text-primary",
                                )}
                              />
                              <span>{time}</span>
                            </span>
                          </div>
                        </li>
                      ),
                    )}
                  </ol>
                </FramePanel>

                <FrameFooter className="flex-row items-center justify-between px-4 py-3 text-[10px] font-medium tracking-[0.15em] uppercase">
                  <span>{gatherings.length} weekly gatherings</span>
                  <Link
                    href="/services"
                    className="text-primary inline-flex items-center gap-1 transition-opacity hover:opacity-80"
                  >
                    <span>Full schedule</span>
                    <ChevronRightIcon size={13} />
                  </Link>
                </FrameFooter>
              </Frame>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
};
