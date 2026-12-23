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
import { getServiceBySlug, mockServices, type ServiceItem } from "~/lib/mock";

const DEFAULT_LOCATION = "Kudenda, Kaduna";

function getEventSchedule(service: ServiceItem) {
  return {
    dateLabel:
      service.kind === "special"
        ? service.dateLabel || service.day || "Special Date"
        : service.day
          ? `Every ${service.day}`
          : "Schedule TBA",
    timeLabel: service.time || "Time TBA",
  };
}

export async function generateStaticParams() {
  return mockServices
    .filter((service): service is ServiceItem & { slug: string } => Boolean(service.slug))
    .map((service) => ({ slug: service.slug }));
}

export async function generateMetadata(props: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const service = getServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };

  return {
    title: service.name,
    description: service.description,
    alternates: { canonical: `/services/${slug}` },
  };
}

export const instant = false;

export default async function ServiceDetailsPage(props: PageProps<"/services/[slug]">) {
  const { slug } = await props.params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const { dateLabel, timeLabel } = getEventSchedule(service);
  const locationName = service.location || DEFAULT_LOCATION;
  const registerHref = `/services/${service.slug ?? slug}/register` as Route;
  const registeredCount = service.registeredCount ?? 0;
  const goingCount = service.goingCount ?? 0;

  return (
    <main className="bg-background text-foreground">
      <QuickHero
        eyebrow={`${service.kind === "special" ? "Special Event" : "Service"} · ${dateLabel}`}
        title={service.name}
        description={service.description}
        metaCard={{
          variant: "shadow",
          items: [
            { icon: <RiMapPinRangeLine className="size-4" />, label: locationName, emphasis: true },
          ],
          secondaryItems: [
            { icon: <CalendarDaysIcon className="size-4" />, label: dateLabel },
            { icon: <ClockIcon className="size-4" />, label: timeLabel },
          ],
          action:
            service.kind === "special"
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
              <div className="text-foreground/85 space-y-4 text-base leading-relaxed">
                {service.about && service.about.length > 0 ? (
                  service.about.map((paragraph, index) => <p key={index}>{paragraph}</p>)
                ) : (
                  <p>{service.description}</p>
                )}
              </div>

              {service.kind === "special" && (
                <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
                  <Card variant="border" className="gap-0 px-4 py-3.5 sm:px-5">
                    <p className="text-sm text-muted-foreground">Registered</p>
                    <Counter
                      fromNumber={0}
                      number={registeredCount}
                      thousandSeparator=","
                      className="text-2xl mt-2 sm:text-3xl font-semibold"
                      padStart
                      padLength={3}
                    />
                  </Card>

                  <Card variant="border" className="gap-0 px-4 py-3.5 sm:px-5">
                    <p className="text-sm text-muted-foreground">Going</p>
                    <Counter
                      fromNumber={0}
                      number={goingCount}
                      thousandSeparator=","
                      className="text-2xl mt-2 sm:text-3xl font-semibold"
                      padStart
                      padLength={3}
                    />
                  </Card>
                </div>
              )}
            </div>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-32">
            <Card variant="shadow" className="p-6 gap-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-primary uppercase">
                  {service.kind === "special" ? "Admission Pass" : "Weekly Gathering"}
                </span>
                <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                  #{service.slug?.slice(0, 6) ?? "LIVE"}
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

              {service.kind === "special" && (
                <Button
                  variant="red"
                  size="lg"
                  nativeButton={false}
                  render={<Link href={registerHref} />}
                  className="w-full"
                >
                  <span>Claim Spot — {service.name}</span>
                </Button>
              )}
            </Card>
          </aside>
        </Container>
      </section>
    </main>
  );
}
