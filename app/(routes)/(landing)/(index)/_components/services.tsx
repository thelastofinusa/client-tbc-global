/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
"use client";

import { cn } from "cn";
import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import React from "react";
import { RiMapPinRangeLine } from "react-icons/ri";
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
    return WEEKDAY_SHORT[service.weekday] ?? service.weekday.slice(0, 3).toUpperCase();
  }
  return "WK";
}

function getTimeLabel(service: ServiceQueryResult): string {
  if (!service.startTime) return "Time TBA";
  const start = formatTime12h(service.startTime);
  return service.endTime ? `${start} – ${formatTime12h(service.endTime)}` : start;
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
        Come as you are. Whether it’s your first time or your hundredth, there’s a seat and a warm
        welcome waiting for you.
      </p>

      <Button
        variant="dark"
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
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="border-line bg-card flex items-center justify-between gap-4 rounded-xs border p-5 shadow-[4px_4px_0px_0px_var(--color-line)]"
        >
          <div className="flex items-center gap-4">
            <div className="bg-secondary h-12 w-14 rounded-xs motion-safe:animate-pulse" />
            <div className="space-y-2">
              <div className="bg-secondary h-5 w-44 rounded-xs motion-safe:animate-pulse" />
              <div className="bg-secondary h-3.5 w-28 rounded-xs motion-safe:animate-pulse" />
            </div>
          </div>
          <div className="bg-secondary hidden h-7 w-24 rounded-xs sm:block motion-safe:animate-pulse" />
        </div>
      ))}
    </div>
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
        const activeServices = (data.services ?? []).filter((s) => s.isActive !== false);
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
              <div className="border-line bg-card rounded-xs border border-dashed p-8 text-sm text-muted-foreground">
                Our schedule is being updated. Check back shortly.
              </div>
            ) : (
              <ol className="space-y-4">
                {gatherings.map(({ id, badge, kindLabel, title, time, location, highlight }) => (
                  <li
                    key={id}
                    className={cn(
                      "flex flex-col gap-4 rounded-xs border p-5 transition-transform duration-150 sm:flex-row sm:items-center sm:justify-between sm:p-6",
                      highlight
                        ? "border-foreground bg-card shadow-[6px_6px_0px_0px_var(--color-primary)]"
                        : "border-line bg-card shadow-[4px_4px_0px_0px_var(--color-line)] hover:-translate-x-0.5 hover:-translate-y-0.5",
                    )}
                  >
                    <div className="flex items-start gap-4 sm:items-center sm:gap-5">
                      <div
                        className={cn(
                          "flex h-14 w-16 shrink-0 flex-col items-center justify-center rounded-xs border font-mono",
                          highlight
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-line bg-muted/60 text-foreground",
                        )}
                      >
                        <span className="text-xs font-extrabold tracking-[0.14em]">{badge}</span>
                        <span
                          className={cn(
                            "mt-0.5 text-[9px] tracking-[0.12em] uppercase",
                            highlight ? "text-primary-foreground/80" : "text-muted-foreground",
                          )}
                        >
                          {highlight ? "Main" : kindLabel.slice(0, 6)}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-serif text-xl leading-tight font-extrabold tracking-[-0.03em] sm:text-2xl">
                          {title}
                        </h3>
                        <p className="text-muted-foreground mt-1.5 flex items-center gap-1.5 text-xs">
                          <RiMapPinRangeLine
                            size={13}
                            className="text-primary shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{location}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t pt-3 sm:border-t-0 sm:pt-0 sm:text-right">
                      <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase sm:hidden">
                        Time
                      </span>
                      <span className="font-mono text-xs font-bold tracking-[0.06em] whitespace-nowrap">
                        {time}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
};
