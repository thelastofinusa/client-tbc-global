"use client";

import {
  CalendarDaysIcon,
  ClockIcon,
  MapPinIcon,
  TicketIcon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import React from "react";
import { GoFlame } from "react-icons/go";
import { RiMapPinRangeLine } from "react-icons/ri";
import {
  Frame,
  FrameFooter,
  FrameHeader,
  FramePanel,
} from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import {
  type DetailGalleryItem,
  DetailMainContent,
} from "~/components/shared/detail-main-content";
import { NotFoundComp } from "~/components/shared/not-found";
import { urlFor } from "~/sanity/lib/image";
import type { EventQueryResult } from "~/sanity/queries/event.query";
import { QuickHero, QuickHeroSkeleton } from "../../_components/quick-hero";
import { getEventDate, getEventTime, getRegistrationState } from "../event";

const DEFAULT_LOCATION = "Kudenda, Kaduna";

export function EventDetailsClient({ slug }: { slug: string }) {
  const [event, setEvent] = React.useState<EventQueryResult | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [notFoundState, setNotFoundState] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    setLoading(true);
    setNotFoundState(false);

    fetch(`/api/events/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 404) {
          if (active) {
            setEvent(null);
            setNotFoundState(true);
          }
          return null;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return (await res.json()) as { event?: EventQueryResult };
      })
      .then((data) => {
        if (!active || !data) return;
        setEvent(data.event ?? null);
        if (!data.event) setNotFoundState(true);
      })
      .catch(() => {
        if (!active) return;
        setEvent(null);
        setNotFoundState(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) return <QuickHeroSkeleton hasFooter />;
  if (notFoundState || !event) return <NotFoundComp fullHeight={false} />;

  const { label: dateLabel } = getEventDate(event);
  const timeLabel = getEventTime(event);
  const locationName = event.venue || DEFAULT_LOCATION;
  const registrationState = getRegistrationState(event);
  const registerHref = event.slug
    ? (`/services/${event.slug}/register` as Route)
    : undefined;
  const canRegister =
    Boolean(registerHref) && registrationState === "open" && !event.isCancelled;

  const bannerUrl = event.bannerImage
    ? urlFor(event.bannerImage)
        .width(1600)
        .height(800)
        .auto("format")
        .quality(85)
        .url()
    : null;
  const bannerAlt = event.bannerImage?.alt || event.title || "Event banner";

  const eyebrowLabel = event.isCancelled
    ? `Cancelled · ${dateLabel}`
    : event.expression?.title
      ? `${event.expression.title} · ${dateLabel}`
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

  const aboutParagraphs =
    event.about && event.about.length > 0
      ? event.about
      : event.summary
        ? [event.summary]
        : [];

  const aside = (
    <Frame stacked className="rounded-2xl">
      <FramePanel className="rounded-[20px] p-6">
        <FrameHeader className="flex-row items-center justify-between gap-2 p-0">
          <span className="text-primary font-mono text-[10px] font-bold tracking-[0.2em] uppercase">
            {event.registrationEnabled ? "Admission Pass" : "Special Event"}
          </span>
          {event.slug && (
            <span className="text-muted-foreground font-mono text-[10px] tracking-[0.14em] uppercase">
              #{event.slug.slice(0, 6)}
            </span>
          )}
        </FrameHeader>

        <div className="mt-5 flex items-baseline justify-between gap-4">
          <p className="text-lg leading-none font-semibold">{timeLabel}</p>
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
  );

  return (
    <main className="bg-background text-foreground divide-y">
      <QuickHero
        eyebrow={eyebrowLabel}
        title={event.title}
        description={event.summary ?? ""}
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
        footer={
          bannerUrl
            ? {
                src: bannerUrl,
                alt: bannerAlt,
                badge: (
                  <>
                    <GoFlame size={13} className="text-primary" />
                    {event.registrationEnabled
                      ? "Registration Ongoing"
                      : "Gathering"}
                  </>
                ),
                title: bannerAlt,
              }
            : undefined
        }
      />

      <DetailMainContent
        aboutEyebrow="About This Gathering"
        aboutHeading="What this gathering is about"
        about={
          aboutParagraphs.length > 0
            ? { kind: "paragraphs", paragraphs: aboutParagraphs }
            : undefined
        }
        galleryHeading="Event Gallery"
        aside={aside}
      />
    </main>
  );
}
