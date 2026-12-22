/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
/** biome-ignore-all lint/a11y/useAnchorContent: <explanation> */
import { PortableText } from "@portabletext/react";
import {
  ArrowUpRightIcon,
  CalendarDaysIcon,
  ClockIcon,
  MapPinIcon,
  TicketIcon,
} from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import React from "react";
import { RiMapPinRangeLine } from "react-icons/ri";
import { QuickHero } from "~/app/(routes)/(landing)/_components/quick-hero";
import { Button } from "~/components/shadcn/button";
import { Card } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { EventStatusBadge } from "~/components/shared/event-status-badge";
import { Eyebrow } from "~/components/shared/eyebrow";
import { getServiceBySlug, getServiceSlugs, type ServiceRecord } from "~/sanity/data/services.data";

const DISPLAY_TIME_ZONE = "Africa/Lagos";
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

function formatEventDate(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-NG", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: DISPLAY_TIME_ZONE,
  }).format(date);
}

function getCalendarDayKey(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: DISPLAY_TIME_ZONE,
  }).format(date);
}

function formatEventTime(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-NG", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: DISPLAY_TIME_ZONE,
  }).format(date);
}

function getEventSchedule(service: ServiceRecord) {
  const startsAt = service.extraDetails?.duration?.startsAt;
  const endsAt = service.extraDetails?.duration?.endsAt;

  if (startsAt || endsAt) {
    const startDay = getCalendarDayKey(startsAt);
    const endDay = getCalendarDayKey(endsAt);
    const isMultiDay = Boolean(startDay && endDay && startDay !== endDay);

    const dateLabel = startsAt
      ? isMultiDay
        ? `${formatEventDate(startsAt)} – ${formatEventDate(endsAt)}`
        : formatEventDate(startsAt)
      : "Special Date";

    const timeLabel =
      [formatEventTime(startsAt), formatEventTime(endsAt)].filter(Boolean).join(" – ") ||
      "Time TBA";

    return { dateLabel, timeLabel };
  }

  const startLabel = formatClockTime(service.startTime);
  const endLabel = formatClockTime(service.endTime);

  return {
    dateLabel: service.weekday ? `Every ${service.weekday}` : "Schedule TBA",
    timeLabel: [startLabel, endLabel].filter(Boolean).join(" – ") || "Time TBA",
  };
}

export async function generateStaticParams() {
  const slugs = await getServiceSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };

  return {
    title: service.name,
    description: service.overview,
    alternates: { canonical: `/services/${slug}` },
  };
}

async function ServiceDetailsContent(props: { params: PageProps<"/services/[slug]">["params"] }) {
  const { slug } = await props.params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const details = service.extraDetails;
  const { dateLabel, timeLabel } = getEventSchedule(service);
  const locationName = details?.location?.name || DEFAULT_LOCATION;
  const mapUrl =
    details?.location?.mapProvider && details.location.mapProvider !== "none"
      ? details.location.mapUrl
      : undefined;

  const registration = details?.registration;
  const isExternalReg =
    registration?.enabled &&
    registration.mode === "external-url" &&
    Boolean(registration.externalUrl);
  const isFormReg = registration?.enabled && registration.mode === "form-builder";
  const canRegister = isExternalReg || isFormReg;

  const registerHref = isExternalReg
    ? registration.externalUrl!
    : (`/services/${details?.slug ?? slug}/register` as Route);

  return (
    <>
      <QuickHero
        eyebrow={`${service.kind === "special" ? "Special Event" : "Service"} · ${dateLabel}`}
        title={service.name}
        description={service.overview}
        others={
          <Card
            variant="shadow"
            className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
          >
            <div className="min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                {service.kind === "special" && (
                  <EventStatusBadge
                    manualStatus={details?.status}
                    startsAt={details?.duration?.startsAt}
                    endsAt={details?.duration?.endsAt}
                  />
                )}
                {mapUrl ? (
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground hover:text-primary inline-flex items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline sm:text-sm"
                  >
                    <RiMapPinRangeLine className="text-primary size-4 shrink-0" />
                    <span>{locationName}</span>
                    <ArrowUpRightIcon className="size-3.5 shrink-0" />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium sm:text-sm">
                    <RiMapPinRangeLine className="text-primary size-4 shrink-0" />
                    <span>{locationName}</span>
                  </span>
                )}
              </div>

              <div className="text-muted-foreground flex flex-col gap-1.5 text-xs font-medium sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-1 sm:text-sm">
                <span className="inline-flex items-center gap-2">
                  <CalendarDaysIcon className="text-primary size-4 shrink-0" />
                  <span>{dateLabel}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <ClockIcon className="text-primary size-4 shrink-0" />
                  <span>{timeLabel}</span>
                </span>
              </div>
            </div>

            {canRegister && (
              <Button
                variant="red"
                size="lg"
                nativeButton={false}
                render={
                  isExternalReg ? (
                    <a href={registerHref} target="_blank" rel="noopener noreferrer" />
                  ) : (
                    <Link href={registerHref as Route} />
                  )
                }
                className="shrink-0"
              >
                <TicketIcon className="size-4" />
                <span>{registration?.submitLabel || "Register"}</span>
              </Button>
            )}
          </Card>
        }
      />

      <section className="bg-secondary py-12 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[1fr_360px] lg:items-start">
          <div className="space-y-10">
            <div className="space-y-4">
              <Eyebrow label="About This Gathering" className="text-primary" />
              <h2 className="font-serif text-3xl font-extrabold tracking-[-0.03em]">
                What this gathering is about
              </h2>
              <div className="text-foreground/85 space-y-4 text-base leading-relaxed">
                {Array.isArray(details?.aboutEvent) && details.aboutEvent.length > 0 ? (
                  <PortableText value={details.aboutEvent as never} />
                ) : (
                  <p>{service.overview}</p>
                )}
              </div>
            </div>

            {details?.whatToExpect && details.whatToExpect.length > 0 && (
              <div className="space-y-5">
                <h3 className="font-serif text-2xl font-extrabold tracking-[-0.03em]">
                  What to expect
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {details.whatToExpect.map((point) => (
                    <Card key={point._key} variant="shadow" className="p-5">
                      <h4 className="font-serif text-lg font-bold tracking-[-0.02em]">
                        {point.title}
                      </h4>
                      {point.summary && (
                        <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
                          {point.summary}
                        </p>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="bg-navy border-navy space-y-5 rounded-none border p-6 text-white">
            <p className="text-accent font-mono text-xs font-bold tracking-[0.16em] uppercase">
              Event Details
            </p>

            <dl className="divide-y divide-white/15 border-y border-white/15 text-sm">
              <div className="py-3">
                <dt className="font-mono text-[10px] tracking-[0.14em] text-white/60 uppercase">
                  Schedule
                </dt>
                <dd className="mt-1 font-medium">{dateLabel}</dd>
              </div>
              <div className="py-3">
                <dt className="font-mono text-[10px] tracking-[0.14em] text-white/60 uppercase">
                  Time
                </dt>
                <dd className="mt-1 font-medium">{timeLabel}</dd>
              </div>
              <div className="py-3">
                <dt className="font-mono text-[10px] tracking-[0.14em] text-white/60 uppercase">
                  Location
                </dt>
                <dd className="mt-1 flex items-start gap-2 font-medium">
                  <MapPinIcon className="text-accent mt-0.5 size-4 shrink-0" />
                  <span>{locationName}</span>
                </dd>
                {mapUrl && (
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-bold tracking-[0.1em] uppercase underline-offset-4 hover:underline"
                  >
                    <span>Open map</span>
                    <ArrowUpRightIcon className="size-3.5" />
                  </a>
                )}
              </div>
            </dl>

            {canRegister && (
              <Button
                variant="red"
                size="lg"
                nativeButton={false}
                render={
                  isExternalReg ? (
                    <a href={registerHref} target="_blank" rel="noopener noreferrer" />
                  ) : (
                    <Link href={registerHref as Route} />
                  )
                }
                className="w-full"
              >
                <span>{registration?.submitLabel || `Register for ${service.name}`}</span>
              </Button>
            )}
          </aside>
        </Container>
      </section>
    </>
  );
}

export default function ServiceDetailsPage(props: PageProps<"/services/[slug]">) {
  return (
    <main className="bg-background text-foreground">
      <React.Suspense fallback={null}>
        <ServiceDetailsContent params={props.params} />
      </React.Suspense>
    </main>
  );
}
