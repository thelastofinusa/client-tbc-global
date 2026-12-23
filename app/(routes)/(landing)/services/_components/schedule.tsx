/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
import { cn } from "cn";
import { ArrowUpRightIcon, ClockIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import type React from "react";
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

export const ServiceSchedule: React.FC<{ services: ServiceItem[] }> = ({ services }) => {
  return (
    <section id="services" className="bg-secondary scroll-mt-20 py-14 md:py-20">
      <Container>
        <div>
          <Eyebrow label="Gather With Us" className="text-primary" />
          <h2 className="mt-4 font-serif text-4xl leading-[1.02] font-extrabold tracking-[-0.055em] sm:text-5xl md:text-6xl">
            Service Schedule
          </h2>
        </div>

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
              const isSpecialEvent = service.kind === "special";
              const href =
                isSpecialEvent && service.slug ? (`/services/${service.slug}` as Route) : undefined;
              const { dayLabel, timeLabel } = getScheduleMeta(service);

              const Comp = href ? Link : "div";

              return (
                <Comp href={href as Route} key={index}>
                  <Card
                    variant={isFeatured ? "dark" : "shadow"}
                    className={cn(
                      "group relative flex h-full flex-col justify-between p-6 shadow-md transition-transform duration-200 sm:p-7",
                      isFeatured && "border-secondary border",
                      href && "hover:-translate-y-0.5",
                    )}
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
                          {isSpecialEvent ? "Special event" : "Weekly"}
                        </span>
                      </div>

                      <h3 className="mt-5 font-serif text-2xl leading-[1.1] font-extrabold tracking-[-0.03em] sm:text-[1.7rem]">
                        {service.name}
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
                </Comp>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
};
