/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
"use client";

import { cn } from "cn";
import { ArrowUpRightIcon, ClockIcon, MapPinIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import React from "react";
import { Card } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import type { EventQueryResult } from "~/sanity/queries/event.query";
import { getEventDate, getEventTime, getRegistrationState, type RegistrationState } from "../event";

const REGISTRATION_LABELS: Record<RegistrationState, string> = {
  open: "Registration open",
  full: "Fully booked",
  closed: "Registration closed",
  none: "Free entry",
};

const EventCard: React.FC<{ event: EventQueryResult }> = ({ event }) => {
  const date = getEventDate(event);
  const registration = getRegistrationState(event);
  const chipLabel = event.isCancelled ? "Cancelled" : REGISTRATION_LABELS[registration];
  const isOpen = registration === "open" && !event.isCancelled;
  const href = event.slug ? (`/services/${event.slug}` as Route) : undefined;

  const content = (
    <Card
      variant="shadow"
      className={cn(
        "flex h-full flex-col gap-5 p-6 shadow-md transition-transform duration-200 sm:flex-row sm:p-7",
        href && "group-hover:-translate-y-0.5",
        event.isCancelled && "opacity-60",
      )}
    >
      <div className="border-line flex shrink-0 items-baseline gap-3 border-b pb-4 sm:w-28 sm:flex-col sm:items-start sm:gap-1 sm:border-r sm:border-b-0 sm:pr-5 sm:pb-0">
        <span className="text-primary font-mono text-xs font-bold tracking-[0.2em]">
          {date.month}
        </span>
        <span className="font-serif text-4xl leading-none font-extrabold tracking-[-0.04em]">
          {date.day}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-5">
        <div>
          {event.expression?.title && (
            <p className="text-muted-foreground font-mono text-[10px] font-bold tracking-[0.16em] uppercase">
              {event.expression.title}
            </p>
          )}
          <h3 className="mt-2 font-serif text-2xl leading-[1.1] font-extrabold tracking-[-0.03em] sm:text-[1.7rem]">
            {event.title}
          </h3>
          {event.summary && (
            <p className="text-muted-foreground mt-2.5 line-clamp-2 text-sm leading-relaxed">
              {event.summary}
            </p>
          )}
        </div>

        <div className="space-y-3 border-t pt-4">
          <p className="text-[11px] font-semibold uppercase">{date.label}</p>

          <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon size={13} className="shrink-0" aria-hidden="true" />
              {getEventTime(event)}
            </span>
            {event.venue && (
              <span className="inline-flex items-center gap-1.5">
                <MapPinIcon size={13} className="shrink-0" aria-hidden="true" />
                {event.venue}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <span
              className={cn(
                "rounded-xs border px-2.5 py-1 text-[11px] font-semibold tracking-[0.06em]",
                isOpen
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : "border-line bg-muted text-foreground",
              )}
            >
              {chipLabel}
            </span>

            {href && (
              <span className="text-primary inline-flex shrink-0 items-center gap-1 text-[11px] font-bold tracking-[0.12em] uppercase">
                <span>View details</span>
                <ArrowUpRightIcon
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            )}
          </div>
        </div>
      </div>
    </Card>
  );

  if (!href) {
    return <li className="h-full">{content}</li>;
  }

  return (
    <li className="h-full">
      <Link href={href} className="group block h-full focus:outline-none">
        {content}
      </Link>
    </li>
  );
};

function EventsSectionSkeleton() {
  return (
    <ul className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
      {Array.from({ length: 2 }).map((_, i) => (
        <li key={i} className="h-full">
          <Card
            variant="shadow"
            className="flex h-full flex-col gap-5 p-6 shadow-md sm:flex-row sm:p-7"
          >
            <div className="border-line flex shrink-0 items-baseline gap-3 border-b pb-4 sm:w-28 sm:flex-col sm:items-start sm:gap-2 sm:border-r sm:border-b-0 sm:pr-5 sm:pb-0">
              <div className="bg-secondary h-3.5 w-10 rounded-xs motion-safe:animate-pulse" />
              <div className="bg-secondary h-10 w-14 rounded-xs motion-safe:animate-pulse" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <div className="bg-secondary h-3 w-28 rounded-xs motion-safe:animate-pulse" />
                <div className="bg-secondary h-7 w-3/4 rounded-xs motion-safe:animate-pulse" />
                <div className="bg-secondary h-4 w-full rounded-xs motion-safe:animate-pulse" />
              </div>
              <div className="space-y-3 border-t pt-4">
                <div className="bg-secondary h-3 w-36 rounded-xs motion-safe:animate-pulse" />
                <div className="flex items-center justify-between gap-3">
                  <div className="bg-secondary h-6 w-28 rounded-xs motion-safe:animate-pulse" />
                  <div className="bg-secondary h-4 w-24 rounded-xs motion-safe:animate-pulse" />
                </div>
              </div>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}

export const EventsSection: React.FC = () => {
  const [events, setEvents] = React.useState<EventQueryResult[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;

    fetch("/api/events", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ events?: EventQueryResult[] }>;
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
            <div className="border-line bg-card mt-10 rounded-sm border border-dashed p-8">
              <p className="text-muted-foreground text-sm">
                No upcoming events right now. Check back soon.
              </p>
            </div>
          ) : (
            <ul className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
              {events.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </ul>
          )}
        </div>
      </Container>
    </section>
  );
};
