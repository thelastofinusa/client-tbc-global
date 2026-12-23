import { cn } from "cn";
import { ArrowUpRightIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { FiClock } from "react-icons/fi";
import { Card } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import type { ServiceItem } from "~/lib/mock";

function getScheduleMeta(item: ServiceItem) {
  if (item.kind === "special") {
    return {
      dayLabel: item.dateLabel || item.day || "Special Date",
      timeLabel: item.time || "Time TBA",
    };
  }

  return {
    dayLabel: item.day ? `Every ${item.day}` : "Weekly",
    timeLabel: item.time || "Time TBA",
  };
}

function ServiceScheduleCard({ item, index }: { item: ServiceItem; index: number }) {
  const isFeatured = Boolean(item.featured);
  const isSpecialEvent = item.kind === "special";
  const href = isSpecialEvent && item.slug ? (`/services/${item.slug}` as Route) : undefined;
  const { dayLabel, timeLabel } = getScheduleMeta(item);

  const cardBody = (
    <Card
      variant="shadow"
      className={cn(
        "group relative flex h-full flex-col justify-between p-6 transition-transform duration-200 sm:p-7",
        isFeatured ? "bg-navy border-secondary text-white" : "bg-card text-foreground",
        href && "hover:-translate-y-0.5",
      )}
    >
      <div>
        {/* Top masthead: index + type pill (never collides with long dates) */}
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
            {isSpecialEvent ? "Special event" : "Weekly"}
          </span>
        </div>

        {/* Title & overview */}
        <h3 className="mt-5 font-serif text-2xl leading-[1.1] font-extrabold tracking-[-0.03em] sm:text-[1.7rem]">
          {item.name}
        </h3>

        {item.description && (
          <p
            className={cn(
              "mt-2.5 text-sm leading-relaxed",
              isFeatured ? "text-white/75" : "text-muted-foreground",
            )}
          >
            {item.description}
          </p>
        )}
      </div>

      {/* Stacked schedule block: date and time each get their own line */}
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
            <FiClock size={13} className="shrink-0" aria-hidden="true" />
            <span>{timeLabel}</span>
          </span>

          {href && (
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
          )}
        </div>
      </div>
    </Card>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {cardBody}
      </Link>
    );
  }

  return cardBody;
}

export const ServiceTime = ({ services }: { services: ServiceItem[] }) => {
  const events = services.filter((item) => item.kind === "special");
  const weeklyServices = services.filter((item) => item.kind === "weekly");

  return (
    <section id="services" className="bg-secondary scroll-mt-20 py-14 md:py-20">
      <Container className="space-y-14">
        {/* Special Events */}
        {events.length > 0 && (
          <div>
            <div>
              <Eyebrow label="Upcoming Gatherings" className="text-primary" />
              <h2 className="mt-4 font-serif text-4xl leading-[1.02] font-extrabold tracking-[-0.055em] sm:text-5xl md:text-6xl">
                Special Events
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {events.map((item, index) => (
                <ServiceScheduleCard key={item.id} item={item} index={index} />
              ))}
            </div>
          </div>
        )}

        {/* Service Schedule */}
        <div>
          <div>
            <Eyebrow label="Weekly Rhythm" className="text-primary" />
            <h2 className="mt-4 font-serif text-4xl leading-[1.02] font-extrabold tracking-[-0.055em] sm:text-5xl md:text-6xl">
              Service Schedule
            </h2>
          </div>

          {weeklyServices.length === 0 ? (
            <div className="border-line bg-card mt-10 rounded-sm border border-dashed p-8">
              <p className="text-muted-foreground text-sm">
                Our schedule is being updated. Check back shortly.
              </p>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {weeklyServices.map((item, index) => (
                <ServiceScheduleCard key={item.id} item={item} index={index} />
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
};
