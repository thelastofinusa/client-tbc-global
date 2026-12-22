import { ChevronRightIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { RiMapPinRangeLine } from "react-icons/ri";
import { Button } from "~/components/shadcn/button";
import { Card } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import type { ServiceRecord } from "~/sanity/data/services.data";

const DEFAULT_LOCATION = "Kudenda, Kaduna";

function formatClockTime(time?: string) {
  if (!time) return "";
  const [rawHour, rawMinute] = time.split(":");
  const hour = Number(rawHour);
  const minute = Number(rawMinute);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return time;

  const period = hour >= 12 ? "PM" : "AM";
  const twelveHour = hour % 12 || 12;
  return `${twelveHour}:${String(minute).padStart(2, "0")} ${period}`;
}

function formatEventTime(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getBadgeLabel(service: ServiceRecord) {
  if (service.kind === "weekly" && service.weekday) {
    return service.weekday.slice(0, 3);
  }

  const startsAt = service.extraDetails?.duration?.startsAt;
  if (startsAt) {
    const date = new Date(startsAt);
    if (!Number.isNaN(date.getTime())) {
      return new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date);
    }
  }

  return service.kind === "special" ? "EVT" : "WK";
}

function getTimeLabel(service: ServiceRecord) {
  if (service.kind === "special") {
    const startLabel = formatEventTime(service.extraDetails?.duration?.startsAt);
    const endLabel = formatEventTime(service.extraDetails?.duration?.endsAt);
    return [startLabel, endLabel].filter(Boolean).join(" – ") || "Time TBA";
  }

  const startLabel = formatClockTime(service.startTime);
  const endLabel = formatClockTime(service.endTime);
  return [startLabel, endLabel].filter(Boolean).join(" – ") || "Time TBA";
}

export const ServicesHeroComponent = ({ services }: { services: ServiceRecord[] }) => {
  const hasFeatured = services.some((s) => s.featured);

  const gatherings = services.map((s, index) => ({
    id: s._id,
    slug: s.kind === "special" ? s.extraDetails?.slug : undefined,
    kind: s.kind,
    badge: getBadgeLabel(s),
    title: s.name,
    time: getTimeLabel(s),
    location: s.extraDetails?.location?.name || DEFAULT_LOCATION,
    highlight: Boolean(s.featured) || (index === 0 && !hasFeatured),
  }));

  return (
    <section aria-label="Services" className="flex-1 overflow-x-clip">
      <Container className="py-16 md:py-24">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[0.9fr_1.35fr] md:items-start md:gap-x-14">
          <div className="flex flex-col items-start md:sticky md:top-32">
            <Eyebrow lineClass="bg-primary" label="Gather with us" />

            <h2 className="mt-5 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
              Many moments,
              <br />
              one open door.
            </h2>

            <p className="text-muted-foreground mt-5 max-w-md text-sm leading-[1.75] sm:text-[15px]">
              Come as you are. Whether it’s your first time or your hundredth, there’s a seat and a
              warm welcome waiting for you.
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

          <ol className="flex flex-col gap-3">
            {gatherings.length === 0 && (
              <Card variant="border" className="p-6">
                <p className="text-muted-foreground text-sm">
                  Our schedule is being updated. Check back shortly.
                </p>
              </Card>
            )}

            {gatherings.map(({ id, slug, kind, badge, title, time, location, highlight }) => {
              const cardContent = (
                <Card
                  variant={highlight ? "red" : "border"}
                  className="grid grid-cols-[64px_1fr] items-center gap-x-5 gap-y-2 px-6 py-5 sm:grid-cols-[76px_1fr_auto] sm:px-7 sm:py-6"
                >
                  <div className="border-current/20 flex flex-col border-r pr-4">
                    <span
                      className={
                        highlight
                          ? "text-accent font-serif text-2xl font-extrabold tracking-tight uppercase sm:text-3xl"
                          : "text-primary font-serif text-2xl font-extrabold tracking-tight uppercase sm:text-3xl"
                      }
                    >
                      {badge}
                    </span>
                    <span
                      className={
                        highlight
                          ? "text-[10px] font-semibold tracking-[0.14em] text-white/75 uppercase"
                          : "text-muted-foreground text-[10px] font-semibold tracking-[0.14em] uppercase"
                      }
                    >
                      {highlight ? "Main" : kind === "special" ? "Event" : "Weekly"}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-serif text-lg font-extrabold tracking-[-0.03em] sm:text-xl">
                      {title}
                    </h3>
                    <p
                      className={
                        highlight
                          ? "mt-1 flex items-center gap-1.5 text-xs text-white/80"
                          : "text-muted-foreground mt-1 flex items-center gap-1.5 text-xs"
                      }
                    >
                      <RiMapPinRangeLine size={13} className="shrink-0" aria-hidden="true" />
                      <span className="truncate">{location}</span>
                    </p>
                  </div>

                  <div className="col-start-2 flex items-center sm:col-start-auto sm:justify-end">
                    <span
                      className={
                        highlight
                          ? "border-white/25 bg-black/15 rounded-xs border px-3 py-1.5 text-xs font-semibold tracking-[0.06em] text-white whitespace-nowrap"
                          : "border-line bg-muted text-foreground rounded-xs border px-3 py-1.5 text-xs font-semibold tracking-[0.06em] whitespace-nowrap"
                      }
                    >
                      {time}
                    </span>
                  </div>
                </Card>
              );

              return (
                <li key={id}>
                  {slug ? (
                    <Link href={`/services/${slug}` as Route} className="block focus:outline-none">
                      {cardContent}
                    </Link>
                  ) : (
                    cardContent
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </section>
  );
};
