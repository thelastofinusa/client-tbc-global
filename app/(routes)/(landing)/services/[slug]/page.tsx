/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */

import { CalendarDaysIcon, ClockIcon, MapPinIcon, TicketIcon } from "lucide-react";
import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RiMapPinRangeLine } from "react-icons/ri";
import { QuickHero } from "~/app/(routes)/(landing)/_components/quick-hero";
import { Button } from "~/components/shadcn/button";
import { Card } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Counter } from "~/components/shared/counter";
import { Eyebrow } from "~/components/shared/eyebrow";
import { mockEvents } from "~/lib/mock";
import { getEventBySlug, getEventDate, getEventTime, getRegistrationState } from "../event";

const DEFAULT_LOCATION = "Kudenda, Kaduna";

export async function generateStaticParams() {
  return mockEvents.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata(props: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const event = getEventBySlug(slug);
  if (!event) return { title: "Event Not Found" };

  return {
    title: event.title,
    description: event.summary,
    alternates: { canonical: `/services/${slug}` },
  };
}

export const instant = false;

export default async function ServiceDetailsPage(props: PageProps<"/services/[slug]">) {
  const { slug } = await props.params;
  const event = getEventBySlug(slug);
  if (!event) notFound();

  const { label: dateLabel } = getEventDate(event);
  const timeLabel = getEventTime(event);
  const locationName = event.venue || DEFAULT_LOCATION;
  const registerHref = `/services/${event.slug}/register` as Route;

  const registrationState = getRegistrationState(event);
  const canRegister = registrationState === "open" && !event.isCancelled;
  const registeredCount =
    event.capacity !== undefined && event.spotsLeft !== undefined
      ? Math.max(0, event.capacity - event.spotsLeft)
      : undefined;
  const spotsLeft = event.spotsLeft;

  const eyebrowLabel = event.isCancelled
    ? `Cancelled · ${dateLabel}`
    : event.expression?.title
      ? `${event.expression.title} · ${dateLabel}`
      : `Special Event · ${dateLabel}`;

  return (
    <main className="bg-background text-foreground">
      <QuickHero
        eyebrow={eyebrowLabel}
        title={event.title}
        description={event.summary}
        metaCard={{
          variant: "shadow",
          items: [
            { icon: <RiMapPinRangeLine className="size-4" />, label: locationName, emphasis: true },
          ],
          secondaryItems: [
            { icon: <CalendarDaysIcon className="size-4" />, label: dateLabel },
            { icon: <ClockIcon className="size-4" />, label: timeLabel },
          ],
          action: canRegister
            ? {
                label: "Register",
                href: registerHref,
                variant: "red",
                icon: <TicketIcon className="size-4" />,
              }
            : undefined,
        }}
      />

      <section className="bg-secondary py-12 md:py-16">
        <Container className="grid gap-10 lg:grid-cols-[1fr_360px] lg:items-start">
          <div className="space-y-10">
            <div className="space-y-4">
              <Eyebrow label="About This Gathering" className="text-primary" />
              <h2 className="font-serif text-3xl font-extrabold tracking-[-0.03em]">
                What this gathering is about
              </h2>
              <div className="text-foreground/85 mt-4 space-y-4 text-sm sm:text-base leading-relaxed">
                {event.about?.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>

              {event.registrationEnabled &&
                registeredCount !== undefined &&
                spotsLeft !== undefined && (
                  <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
                    <Card variant="border" className="gap-0 px-4 py-3.5 sm:px-5">
                      <p className="text-sm text-muted-foreground">Registered</p>
                      <Counter
                        fromNumber={0}
                        number={registeredCount}
                        thousandSeparator=","
                        className="mt-2 text-2xl font-semibold sm:text-3xl"
                      />
                    </Card>

                    <Card variant="border" className="gap-0 px-4 py-3.5 sm:px-5">
                      <p className="text-sm text-muted-foreground">Spots Left</p>
                      <Counter
                        fromNumber={0}
                        number={spotsLeft}
                        thousandSeparator=","
                        className="mt-2 text-2xl font-semibold sm:text-3xl"
                      />
                    </Card>
                  </div>
                )}
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-32">
            <Card variant="shadow" className="gap-0 p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-primary uppercase">
                  {event.registrationEnabled ? "Admission Pass" : "Special Event"}
                </span>
                <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                  #{event.slug.slice(0, 6)}
                </span>
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-4">
                <p className="text-xl leading-none font-semibold">{timeLabel}</p>
                <p className="text-right text-sm font-medium">{dateLabel}</p>
              </div>

              <div className="border-line my-5 flex items-start gap-2.5 border-t border-dashed pt-4">
                <MapPinIcon className="text-primary mt-0.5 size-4 shrink-0" />
                <div className="min-w-0">
                  <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                    Venue
                  </p>
                  <p className="mt-0.5 text-sm font-medium">{locationName}</p>
                </div>
              </div>

              {canRegister ? (
                <Button
                  variant="red"
                  size="lg"
                  nativeButton={false}
                  render={<Link href={registerHref} />}
                  className="w-full"
                >
                  <span>Claim Spot — {event.title}</span>
                </Button>
              ) : (
                registrationState !== "none" && (
                  <p className="text-muted-foreground text-center font-mono text-xs tracking-[0.1em] uppercase">
                    {event.isCancelled
                      ? "Event Cancelled"
                      : registrationState === "full"
                        ? "Registration Full"
                        : "Registration Closed"}
                  </p>
                )
              )}
            </Card>
          </aside>
        </Container>
      </section>
    </main>
  );
}
