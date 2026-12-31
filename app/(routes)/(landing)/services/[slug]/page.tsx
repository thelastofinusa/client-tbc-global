import {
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
import {
  QuickHero,
  QuickHeroSkeleton,
} from "~/app/(routes)/(landing)/_components/quick-hero";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import { getEventBySlug } from "~/lib/dashboard/data";
import { getEventDate, getEventTime, getRegistrationState } from "../event";

const DEFAULT_LOCATION = "Kudenda, Kaduna";

export const instant = false;

export async function generateMetadata(
  props: PageProps<"/services/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Event Not Found" };

  return {
    title: event.title,
    description: event.summary,
    alternates: { canonical: `/services/${slug}` },
  };
}

async function ServiceDetailsContent({
  params,
}: {
  params: PageProps<"/services/[slug]">["params"];
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const { label: dateLabel } = getEventDate(
    event as { startsAt?: string; endsAt?: string },
  );
  const timeLabel = getEventTime(
    event as { startsAt?: string; endsAt?: string },
  );
  const locationName = event.venue || DEFAULT_LOCATION;
  const registerHref = event.slug
    ? (`/services/${event.slug}/register` as Route)
    : undefined;

  const registrationState = getRegistrationState(
    event as {
      registrationEnabled?: boolean;
      registrationClosesAt?: string | undefined;
      capacity?: number | undefined;
    },
  );
  const canRegister =
    Boolean(registerHref) && registrationState === "open" && !event.isCancelled;

  const eyebrowLabel = event.isCancelled
    ? `Cancelled · ${dateLabel}`
    : `Special Event · ${dateLabel}`;

  const mapHref =
    event.location?.mapProvider && event.location.mapProvider !== "none"
      ? event.location.mapUrl
      : undefined;

  const statusLabel = event.isCancelled
    ? "Event Cancelled"
    : registrationState === "full"
      ? "Registration Full"
      : registrationState === "closed"
        ? "Registration Closed"
        : "Free Entry";

  return (
    <main className="bg-background text-foreground divide-y">
      <QuickHero
        eyebrow={eyebrowLabel}
        title={event.title}
        description={event.summary}
        metaCard={{
          variant: "shadow",
          items: [
            {
              icon: <RiMapPinRangeLine className="size-4" />,
              label: locationName,
              emphasis: true,
            },
          ],
          secondaryItems: [
            { icon: <CalendarDaysIcon className="size-4" />, label: dateLabel },
            { icon: <ClockIcon className="size-4" />, label: timeLabel },
          ],
          action:
            canRegister && registerHref
              ? {
                  label: "Register",
                  href: registerHref,
                  variant: "default",
                  icon: <TicketIcon className="size-4" />,
                }
              : undefined,
        }}
        footer={undefined}
      />

      <section className="bg-secondary py-12 md:py-16">
        <Container className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
          <Frame stacked className="rounded-xl">
            <FramePanel className="rounded-lg p-6 sm:p-8">
              <FrameHeader className="gap-2 p-0">
                <Eyebrow
                  label="About This Gathering"
                  className="text-primary"
                />
                <FrameTitle className="font-serif text-3xl font-extrabold tracking-[-0.03em]">
                  What this gathering is about
                </FrameTitle>
              </FrameHeader>

              <FrameDescription className="text-foreground/85 mt-5 space-y-4 text-sm leading-relaxed sm:text-base">
                {event.about && event.about.length > 0 ? (
                  event.about.map((item) => <p key={item}>{item}</p>)
                ) : (
                  <p>{event.summary}</p>
                )}
              </FrameDescription>
            </FramePanel>
          </Frame>

          <aside className="space-y-6 lg:sticky lg:top-32">
            <Frame stacked className="rounded-xl">
              <FramePanel className="rounded-lg p-6">
                <FrameHeader className="flex-row items-center justify-between gap-2 p-0">
                  <span className="text-primary font-mono text-[10px] font-bold tracking-[0.2em] uppercase">
                    {event.registrationEnabled
                      ? "Admission Pass"
                      : "Special Event"}
                  </span>
                  {event.slug && (
                    <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
                      #{event.slug.slice(0, 6)}
                    </span>
                  )}
                </FrameHeader>

                <div className="mt-5 flex items-baseline justify-between gap-4">
                  <p className="text-xl leading-none font-semibold">
                    {timeLabel}
                  </p>
                  <p className="text-right text-sm font-medium">{dateLabel}</p>
                </div>

                <div className="border-border my-5 flex items-start gap-2.5 border-t border-dashed pt-4">
                  <MapPinIcon className="text-primary mt-0.5 size-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
                      Venue
                    </p>
                    <p className="mt-0.5 text-sm font-medium">{locationName}</p>
                    {mapHref && (
                      <a
                        href={mapHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary mt-1.5 inline-block text-xs font-semibold underline underline-offset-4"
                      >
                        Open map directions
                      </a>
                    )}
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
                    Capacity
                  </p>
                  <div className="mt-1 flex items-baseline justify-between gap-4">
                    <span className="text-foreground font-serif text-2xl font-extrabold tabular-nums">
                      {event.capacity === null
                        ? "Unlimited"
                        : `${event.registeredCount} / ${event.capacity}`}
                    </span>
                    {event.capacity !== null && event.capacityReached && (
                      <span className="rounded border border-amber-200/30 bg-amber-50/50 px-2 py-0.5 text-xs font-bold text-amber-700">
                        Fully booked
                      </span>
                    )}
                  </div>
                </div>

                {canRegister && registerHref ? (
                  <Button
                    size="lg"
                    nativeButton={false}
                    render={<Link href={registerHref} />}
                    className="w-full"
                  >
                    <TicketIcon className="size-4" aria-hidden="true" />
                    <span>Claim Spot</span>
                  </Button>
                ) : (
                  registrationState !== "none" && (
                    <p className="text-muted-foreground text-center font-mono text-xs tracking-[0.1em] uppercase">
                      {statusLabel}
                    </p>
                  )
                )}
              </FramePanel>

              <FrameFooter className="text-muted-foreground flex-row items-center justify-between px-6 py-3 font-mono text-[10px] font-medium tracking-[0.12em] uppercase">
                <span>{statusLabel}</span>
                <span>{locationName}</span>
              </FrameFooter>
            </Frame>
          </aside>
        </Container>
      </section>
    </main>
  );
}

export default function ServiceDetailsPage(
  props: PageProps<"/services/[slug]">,
) {
  return (
    <React.Suspense fallback={<QuickHeroSkeleton hasFooter />}>
      <ServiceDetailsContent params={props.params} />
    </React.Suspense>
  );
}
