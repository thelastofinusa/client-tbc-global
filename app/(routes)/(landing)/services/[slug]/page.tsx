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

export default async function ServiceDetailsPage(props: PageProps<"/services/[slug]">) {
  const { slug } = await props.params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const { dateLabel, timeLabel } = getEventSchedule(service);
  const locationName = service.location || DEFAULT_LOCATION;
  const registerHref = `/services/${service.slug ?? slug}/register` as Route;

  return (
    <main className="bg-background text-foreground">
      <QuickHero
        eyebrow={`${service.kind === "special" ? "Special Event" : "Service"} · ${dateLabel}`}
        title={service.name}
        description={service.description}
        others={
          <Card
            variant="shadow"
            className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
          >
            <div className="min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium sm:text-sm">
                  <RiMapPinRangeLine className="text-primary size-4 shrink-0" />
                  <span>{locationName}</span>
                </span>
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

            {service.kind === "special" && (
              <Button
                variant="red"
                size="lg"
                nativeButton={false}
                render={<Link href={registerHref} />}
                className="shrink-0"
              >
                <TicketIcon className="size-4" />
                <span>Register</span>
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
                {service.about && service.about.length > 0 ? (
                  service.about.map((paragraph, index) => <p key={index}>{paragraph}</p>)
                ) : (
                  <p>{service.description}</p>
                )}
              </div>
            </div>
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
              </div>
            </dl>

            {service.kind === "special" && (
              <Button
                variant="red"
                size="lg"
                nativeButton={false}
                render={<Link href={registerHref} />}
                className="w-full"
              >
                <span>Register for {service.name}</span>
              </Button>
            )}
          </aside>
        </Container>
      </section>
    </main>
  );
}
