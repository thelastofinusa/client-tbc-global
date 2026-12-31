/** biome-ignore-all lint/suspicious/noArrayIndexKey: Skeleton placeholders have fixed static order */
"use client";

import { cn } from "cn";
import { ClockIcon } from "lucide-react";
import React from "react";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import { Skeleton } from "~/components/shadcn/skeleton";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

interface NeonService {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  weekday: string;
  startTime: string;
  endTime: string;
  location: { name?: string; mapProvider?: string; mapUrl?: string } | null;
  featured: boolean;
  attendanceEnabled: boolean;
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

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

function getScheduleMeta(service: NeonService) {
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
    <section
      id="services"
      className="bg-secondary scroll-mt-20 py-14 md:py-20"
      aria-busy="true"
    >
      <Container>
        <ServiceScheduleHeader />

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Frame key={i} stacked className="h-full rounded-2xl">
              <FramePanel className="flex flex-1 flex-col justify-between gap-6 rounded-[20px] p-6 sm:p-7">
                <div className="space-y-4">
                  <div className="border-border flex items-center justify-between gap-3 border-b pb-3">
                    <Skeleton className="h-3.5 w-8 rounded-md" />
                    <Skeleton className="h-3.5 w-16 rounded-md" />
                  </div>
                  <Skeleton className="h-7 w-2/3 rounded-md" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full rounded-md" />
                    <Skeleton className="h-4 w-5/6 rounded-md" />
                  </div>
                </div>
              </FramePanel>
              <FrameFooter className="flex-row items-center justify-between px-6 py-3.5 sm:px-7">
                <Skeleton className="h-3.5 w-24 rounded-md" />
                <Skeleton className="h-3.5 w-28 rounded-md" />
              </FrameFooter>
            </Frame>
          ))}
        </div>
      </Container>
    </section>
  );
}

export const ServiceSchedule = () => {
  const [services, setServices] = React.useState<NeonService[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;

    fetch("/api/services", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ services?: NeonService[] }>;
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

  if (loading) return <ServiceScheduleSkeleton />;

  return (
    <section id="services" className="bg-secondary scroll-mt-20 py-14 md:py-20">
      <Container>
        <ServiceScheduleHeader />

        {services.length === 0 ? (
          <Frame stacked className="mt-10 rounded-2xl">
            <FramePanel className="rounded-[20px] border-dashed p-8">
              <FrameDescription className="text-sm">
                Our schedule is being updated. Check back shortly.
              </FrameDescription>
            </FramePanel>
          </Frame>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => {
              const isFeatured = Boolean(service.featured);
              const { dayLabel, timeLabel } = getScheduleMeta(service);

              return (
                <Frame
                  key={service.id}
                  stacked
                  className="group flex h-full rounded-2xl transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <FramePanel
                    className={cn(
                      "flex flex-1 flex-col justify-between rounded-[20px] p-6 sm:p-7",
                      isFeatured &&
                        "bg-primary text-primary-foreground border-primary/40",
                    )}
                  >
                    <div>
                      <FrameHeader
                        className={cn(
                          "flex-row items-center justify-between gap-3 border-b p-0 pb-3",
                          isFeatured
                            ? "border-primary-foreground/20"
                            : "border-border",
                        )}
                      >
                        <span
                          className={cn(
                            "font-mono text-xs font-bold tracking-[0.2em]",
                            isFeatured
                              ? "text-primary-foreground/85"
                              : "text-primary",
                          )}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <span
                          className={cn(
                            "font-mono text-[10px] font-semibold tracking-[0.16em] uppercase",
                            isFeatured
                              ? "text-primary-foreground/80"
                              : "text-muted-foreground",
                          )}
                        >
                          Weekly
                        </span>
                      </FrameHeader>

                      <FrameTitle
                        className={cn(
                          "mt-5 font-serif text-2xl leading-[1.1] font-extrabold tracking-[-0.03em] sm:text-[1.65rem]",
                          isFeatured && "text-primary-foreground",
                        )}
                      >
                        {service.title}
                      </FrameTitle>

                      {service.description && (
                        <FrameDescription
                          className={cn(
                            "mt-2.5 text-sm leading-relaxed",
                            isFeatured && "text-primary-foreground/85",
                          )}
                        >
                          {service.description}
                        </FrameDescription>
                      )}
                    </div>
                  </FramePanel>

                  <FrameFooter className="flex-row items-center justify-between gap-3 px-6 py-3.5">
                    <span className="text-foreground font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                      {dayLabel}
                    </span>

                    <span className="text-muted-foreground inline-flex items-center gap-1.5 font-mono text-[11px] font-medium">
                      <ClockIcon
                        className="size-3 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{timeLabel}</span>
                    </span>
                  </FrameFooter>
                </Frame>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
};
