/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
"use client";

import { cn } from "cn";
import { ArrowUpRightIcon, ClockIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import React from "react";
import { Card } from "~/components/shadcn/card";
import { Skeleton } from "~/components/shadcn/skeleton";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import type { ServiceQueryResult } from "~/sanity/queries/service.query";

const WEEKDAY_LABELS: Record<string, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

function formatTime12h(time?: string): string | undefined {
  if (!time) return undefined;
  const [hourStr, minuteStr] = time.split(":");
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return time;

  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

function getScheduleMeta(service: ServiceQueryResult) {
  const weekday = service.weekday
    ? (WEEKDAY_LABELS[service.weekday] ?? service.weekday)
    : undefined;
  const dayLabel = weekday ? `Every ${weekday}` : "Weekly";

  const start = formatTime12h(service.startTime);
  const end = formatTime12h(service.endTime);
  const timeLabel = start ? (end ? `${start} – ${end}` : start) : "Time TBA";

  return { dayLabel, timeLabel };
}

function ServiceScheduleHeader() {
  return (
    <div>
      <Eyebrow label="Gather With Us" className="text-primary" />
      <h2 className="mt-4 font-serif text-4xl leading-[1.02] font-extrabold tracking-[-0.055em] sm:text-5xl md:text-6xl">
        Service Schedule
      </h2>
    </div>
  );
}

function ServiceScheduleSkeleton() {
  return (
    <section id="services" className="bg-secondary scroll-mt-20 py-14 md:py-20" aria-busy="true">
      <Container>
        <ServiceScheduleHeader />

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card
              key={i}
              variant="shadow"
              className="flex h-full flex-col justify-between p-6 sm:p-7"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                  <Skeleton noPulse className="bg-secondary h-4 w-8" />
                  <Skeleton noPulse className="bg-secondary h-4 w-16 rounded-sm" />
                </div>
                <Skeleton noPulse className="bg-secondary h-7 w-2/3" />
                <div className="space-y-2">
                  <Skeleton noPulse className="bg-secondary h-4 w-full" />
                  <Skeleton noPulse className="bg-secondary h-4 w-5/6" />
                </div>
              </div>
              <div className="mt-6 space-y-2 border-t border-line pt-4">
                <Skeleton noPulse className="bg-secondary h-3.5 w-28" />
                <Skeleton noPulse className="bg-secondary h-4 w-36" />
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}

export const ServiceSchedule = () => {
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

  if (loading) return <ServiceScheduleSkeleton />;

  return (
    <section id="services" className="bg-secondary scroll-mt-20 py-14 md:py-20">
      <Container>
        <ServiceScheduleHeader />

        {services.length === 0 ? (
          <div className="border-line bg-card mt-10 rounded-sm border border-dashed p-8">
            <p className="text-muted-foreground text-sm">
              Our schedule is being updated. Check back shortly.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => {
              const isFeatured = Boolean(service.featured);
              const { dayLabel, timeLabel } = getScheduleMeta(service);

              return (
                <Card
                  key={service._id}
                  variant={isFeatured ? "dark" : "shadow"}
                  className="group relative flex h-full flex-col justify-between p-6 shadow-md transition-transform duration-200 sm:p-7"
                >
                  <div>
                    <div
                      className={cn(
                        "flex items-center justify-between gap-3 border-b pb-3",
                        isFeatured ? "border-white/15" : "border-line",
                      )}
                    >
                      <span
                        className={cn(
                          "font-mono text-xs font-bold tracking-[0.2em]",
                          isFeatured ? "text-accent" : "text-primary",
                        )}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span
                        className={cn(
                          "font-mono text-[10px] font-bold tracking-[0.16em] uppercase",
                          isFeatured ? "text-accent" : "text-muted-foreground",
                        )}
                      >
                        {service.expression?.title ?? "Weekly"}
                      </span>
                    </div>

                    <h3 className="mt-5 font-serif text-2xl leading-[1.1] font-extrabold tracking-[-0.03em] sm:text-[1.7rem]">
                      {service.title}
                    </h3>

                    {service.description && (
                      <p
                        className={cn(
                          "mt-2.5 text-sm leading-relaxed",
                          isFeatured ? "text-white/75" : "text-muted-foreground",
                        )}
                      >
                        {service.description}
                      </p>
                    )}
                  </div>

                  <div
                    className={cn(
                      "mt-6 space-y-2 border-t pt-4",
                      isFeatured ? "border-white/15" : "border-line",
                    )}
                  >
                    <p
                      className={cn(
                        "text-[11px] font-semibold uppercase",
                        isFeatured ? "text-white/90" : "text-foreground",
                      )}
                    >
                      {dayLabel}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 text-xs font-medium",
                          isFeatured ? "text-accent" : "text-muted-foreground",
                        )}
                      >
                        <ClockIcon size={13} className="shrink-0" aria-hidden="true" />
                        <span>{timeLabel}</span>
                      </span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
};
