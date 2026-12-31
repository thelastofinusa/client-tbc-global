/** biome-ignore-all lint/suspicious/noArrayIndexKey: Skeleton placeholders have fixed static order */
"use client";

import { cn } from "cn";
import { ArrowUpRightIcon, ClockIcon, MapPinIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import React from "react";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import { Skeleton } from "~/components/shadcn/skeleton";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import {
  getEventDate,
  getEventTime,
  getRegistrationState,
  type RegistrationState,
} from "../event";

interface NeonEvent {
  id: string;
  title: string;
  slug: string;
  summary: string;
  startsAt: string;
  endsAt: string;
  venue: string;
  location: { name?: string; mapProvider?: string; mapUrl?: string } | null;
  registrationEnabled: boolean;
  registrationClosesAt: string | null;
  capacity: number | null;
  about: string[] | null;
  featured: boolean;
  isCancelled: boolean;
  createdAt: string;
  updatedAt: string;
  registeredCount: number;
  capacityReached: boolean;
}

const REGISTRATION_LABELS: Record<RegistrationState, string> = {
  open: "Registration open",
  full: "Fully booked",
  closed: "Registration closed",
  none: "Free entry",
};

const EventCard: React.FC<{ event: NeonEvent }> = ({ event }) => {
  const date = getEventDate(event as { startsAt?: string; endsAt?: string });
  const registration = getRegistrationState(
    event as {
      registrationEnabled?: boolean;
      registrationClosesAt?: string | undefined;
      capacity?: number | undefined;
    },
  );
  const chipLabel = event.isCancelled
    ? "Cancelled"
    : REGISTRATION_LABELS[registration];
  const isOpen = registration === "open" && !event.isCancelled;
  const href = event.slug ? (`/services/${event.slug}` as Route) : undefined;

  const frameContent = (
    <Frame
      stacked
      className={cn(
        "flex h-full rounded-2xl transition-transform duration-200",
        href && "group-hover:-translate-y-0.5",
        event.isCancelled && "opacity-60",
      )}
    >
      <FramePanel className="flex flex-1 flex-col gap-5 rounded-[20px] p-6 sm:flex-row sm:p-7">
        {/* Date rail */}
        <div className="border-border flex shrink-0 items-baseline gap-3 border-b pb-4 sm:w-24 sm:flex-col sm:items-start sm:gap-1 sm:border-r sm:border-b-0 sm:pr-5 sm:pb-0">
          <span className="text-primary font-mono text-[10px] font-bold tracking-[0.2em] uppercase">
            {date.month}
          </span>
          <span className="font-serif text-4xl leading-none font-extrabold tracking-[-0.04em]">
            {date.day}
          </span>
        </div>

        {/* Details */}
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-5">
          <div>
            <FrameTitle className="group-hover:text-primary mt-2 font-serif text-2xl leading-[1.1] font-extrabold tracking-[-0.03em] transition-colors sm:text-[1.65rem]">
              {event.title}
            </FrameTitle>

            {event.summary && (
              <FrameDescription className="mt-2.5 line-clamp-2 text-sm leading-relaxed">
                {event.summary}
              </FrameDescription>
            )}
          </div>

          <div className="border-border space-y-2.5 border-t pt-4">
            <p className="text-foreground font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
              {date.label}
            </p>

            <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 font-mono">
                <ClockIcon
                  size={13}
                  className="text-primary shrink-0"
                  aria-hidden="true"
                />
                {getEventTime(event as { startsAt?: string; endsAt?: string })}
              </span>
              {event.venue && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPinIcon
                    size={13}
                    className="text-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">{event.venue}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </FramePanel>

      <FrameFooter className="flex-row items-center justify-between gap-3 px-6 py-3.5">
        <span
          className={cn(
            "rounded-md border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase",
            isOpen
              ? "border-primary/30 bg-primary/10 text-primary"
              : "border-border bg-muted text-muted-foreground",
          )}
        >
          {chipLabel}
        </span>

        {href && (
          <span className="text-primary inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
            <span>View details</span>
            <ArrowUpRightIcon
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </span>
        )}
      </FrameFooter>
    </Frame>
  );

  if (!href) {
    return <li className="h-full">{frameContent}</li>;
  }

  return (
    <li className="h-full">
      <Link
        href={href}
        className="group focus-visible:ring-ring block h-full rounded-2xl focus-visible:ring-2 focus-visible:outline-none"
      >
        {frameContent}
      </Link>
    </li>
  );
};

function EventsSectionSkeleton() {
  return (
    <ul className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-2">
      {Array.from({ length: 2 }).map((_, i) => (
        <li key={i} className="h-full">
          <Frame stacked className="h-full rounded-2xl">
            <FramePanel className="flex flex-1 flex-col gap-5 rounded-[20px] p-6 sm:flex-row sm:p-7">
              <div className="border-border flex shrink-0 items-baseline gap-3 border-b pb-4 sm:w-24 sm:flex-col sm:items-start sm:gap-2 sm:border-r sm:border-b-0 sm:pr-5 sm:pb-0">
                <Skeleton className="h-3.5 w-10 rounded-md" />
                <Skeleton className="h-10 w-14 rounded-md" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <Skeleton className="h-3 w-28 rounded-md" />
                  <Skeleton className="h-7 w-3/4 rounded-md" />
                  <Skeleton className="h-4 w-full rounded-md" />
                </div>
                <div className="border-border space-y-2.5 border-t pt-4">
                  <Skeleton className="h-3 w-36 rounded-md" />
                  <Skeleton className="h-4 w-48 rounded-md" />
                </div>
              </div>
            </FramePanel>
            <FrameFooter className="flex-row items-center justify-between px-6 py-3.5 sm:px-7">
              <Skeleton className="h-5 w-28 rounded-md" />
              <Skeleton className="h-4 w-20 rounded-md" />
            </FrameFooter>
          </Frame>
        </li>
      ))}
    </ul>
  );
}

export const EventsSection: React.FC = () => {
  const [events, setEvents] = React.useState<NeonEvent[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;

    fetch("/api/events", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ events?: NeonEvent[] }>;
      })
      .then((data) => {
        if (!active) return;
        setEvents(data.events ?? []);
      })
      .catch(() => {
        if (!active) return;
        setEvents([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="events" className="scroll-mt-20 py-14 md:py-20">
      <Container>
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-12">
          <div className="max-w-md">
            <Eyebrow label="Coming Up" className="text-primary" />
            <h2 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
              Upcoming Events
            </h2>
          </div>
        </div>

        <div suppressHydrationWarning>
          {loading ? (
            <EventsSectionSkeleton />
          ) : events.length === 0 ? (
            <Frame stacked className="mt-10 rounded-2xl">
              <FramePanel className="rounded-[20px] border-dashed p-8">
                <FrameDescription className="text-sm">
                  No upcoming events right now. Check back soon.
                </FrameDescription>
              </FramePanel>
            </Frame>
          ) : (
            <ul className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-2">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </ul>
          )}
        </div>
      </Container>
    </section>
  );
};
