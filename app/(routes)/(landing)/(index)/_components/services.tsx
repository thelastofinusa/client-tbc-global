import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { RiMapPinRangeLine } from "react-icons/ri";
import { Button } from "~/components/shadcn/button";
import { Card } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import { getServices } from "~/lib/mock";

export const ServicesHeroComponent = async () => {
  const services = await getServices();
  const hasFeatured = services.some((s) => s.featured);

  const gatherings = services.map((s, index) => ({
    id: s.id,
    badge: (s.weekday ?? s.day ?? s.kind).slice(0, 3),
    title: s.name,
    time: s.time,
    location: s.location,
    highlight: s.featured || (index === 0 && !hasFeatured),
  }));

  return (
    <section aria-label="Services" className="flex-1 overflow-x-clip">
      <Container className="py-16 md:py-24">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[0.9fr_1.35fr] md:items-start md:gap-x-14">
          <div className="flex flex-col items-start md:sticky md:top-24">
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

            {gatherings.map(({ id, badge, title, time, location, highlight }) => (
              <li key={id}>
                <Card
                  variant={highlight ? "red" : "border"}
                  className={
                    highlight
                      ? "grid grid-cols-[64px_1fr] items-center gap-x-5 gap-y-2 border-0 px-6 py-5 sm:grid-cols-[76px_1fr_auto] sm:px-7 sm:py-6"
                      : "grid grid-cols-[64px_1fr] items-center gap-x-5 gap-y-2 px-6 py-5 sm:grid-cols-[76px_1fr_auto] sm:px-7 sm:py-6"
                  }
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
                      {highlight ? "Main" : "Weekly"}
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
                          : "border-line bg-muted/60 text-foreground rounded-xs border px-3 py-1.5 text-xs font-semibold tracking-[0.06em] whitespace-nowrap"
                      }
                    >
                      {time}
                    </span>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
};
