import { cn } from "cn";
import { ArrowUpRightIcon, ClockIcon, MapPinIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import type React from "react";
import { Card } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import type { EventItem } from "~/lib/mock";
import { getEventDate, getEventTime, getRegistrationState, type RegistrationState } from "../event";

const REGISTRATION_LABELS: Record<RegistrationState, string> = {
  open: "Registration open",
  full: "Fully booked",
  closed: "Registration closed",
  none: "Free entry",
};

const EventCard: React.FC<{ event: EventItem; isFeatured: boolean }> = ({ event, isFeatured }) => {
  const date = getEventDate(event);
  const registration = getRegistrationState(event);
  const chipLabel = event.isCancelled ? "Cancelled" : REGISTRATION_LABELS[registration];
  const isOpen = registration === "open" && !event.isCancelled;
  const divider = isFeatured ? "border-white/15" : "border-line";

  return (
    <li className={cn(isFeatured && "lg:col-span-2")}>
      <Link
        href={`/services/${event.slug}` as Route}
        className="group block h-full focus:outline-none"
      >
        <Card
          variant={isFeatured ? "dark" : "shadow"}
          className={cn(
            "flex h-full flex-col gap-5 p-6 shadow-md transition-transform duration-200 group-hover:-translate-y-0.5 sm:flex-row sm:p-7",
            event.isCancelled && "opacity-60",
          )}
        >
          <div
            className={cn(
              "flex shrink-0 items-baseline gap-3 border-b pb-4 sm:w-28 sm:flex-col sm:items-start sm:gap-1 sm:border-r sm:border-b-0 sm:pr-5 sm:pb-0",
              divider,
            )}
          >
            <span
              className={cn(
                "font-mono text-xs font-bold tracking-[0.2em]",
                isFeatured ? "text-accent" : "text-primary",
              )}
            >
              {date.month}
            </span>
            <span className="font-serif text-4xl leading-none font-extrabold tracking-[-0.04em]">
              {date.day}
            </span>
          </div>

          <div className="flex min-w-0 flex-1 flex-col justify-between gap-5">
            <div>
              {event.expression && (
                <p
                  className={cn(
                    "font-mono text-[10px] font-bold tracking-[0.16em] uppercase",
                    isFeatured ? "text-accent" : "text-muted-foreground",
                  )}
                >
                  {event.expression.title}
                </p>
              )}
              <h3 className="mt-2 font-serif text-2xl leading-[1.1] font-extrabold tracking-[-0.03em] sm:text-[1.7rem]">
                {event.title}
              </h3>
              <p
                className={cn(
                  "mt-2.5 line-clamp-2 text-sm leading-relaxed",
                  isFeatured ? "text-white/75" : "text-muted-foreground",
                )}
              >
                {event.summary}
              </p>
            </div>

            <div className={cn("space-y-3 border-t pt-4", divider)}>
              <p className="text-[11px] font-semibold uppercase">{date.label}</p>

              <div
                className={cn(
                  "flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium",
                  isFeatured ? "text-accent" : "text-muted-foreground",
                )}
              >
                <span className="inline-flex items-center gap-1.5">
                  <ClockIcon size={13} className="shrink-0" aria-hidden="true" />
                  {getEventTime(event)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPinIcon size={13} className="shrink-0" aria-hidden="true" />
                  {event.venue}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <span
                  className={cn(
                    "rounded-xs border px-2.5 py-1 text-[11px] font-semibold tracking-[0.06em]",
                    isFeatured
                      ? "border-white/25 bg-black/15 text-white"
                      : isOpen
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : "border-line bg-muted text-foreground",
                  )}
                >
                  {chipLabel}
                  {isOpen && event.spotsLeft !== undefined && ` · ${event.spotsLeft} left`}
                </span>

                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 text-[11px] font-bold tracking-[0.12em] uppercase",
                    isFeatured ? "text-white" : "text-primary",
                  )}
                >
                  <span>View details</span>
                  <ArrowUpRightIcon
                    className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>
          </div>
        </Card>
      </Link>
    </li>
  );
};

export const EventsSection: React.FC<{ events: EventItem[] }> = ({ events }) => {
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

        {events.length === 0 ? (
          <div className="border-line bg-card mt-10 rounded-sm border border-dashed p-8">
            <p className="text-muted-foreground text-sm">
              No upcoming events right now. Check back soon.
            </p>
          </div>
        ) : (
          <ul className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {events.map((event, index) => (
              <EventCard
                key={event.id}
                event={event}
                isFeatured={Boolean(event.featured) && index === 0}
              />
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
};
