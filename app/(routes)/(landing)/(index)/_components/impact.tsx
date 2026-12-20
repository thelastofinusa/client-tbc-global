import { cn } from "cn";
import React from "react";
import { HiOutlineAcademicCap, HiOutlineHeart, HiOutlineUsers } from "react-icons/hi2";
import { Card, CardContent, CardFooter, CardHeader } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Counter } from "~/components/shared/counter";
import { Eyebrow } from "~/components/shared/eyebrow";

interface ImpactData {
  members: number;
  sponsors: number;
  partners: number;
}

const stats: ImpactData = {
  members: 420,
  sponsors: 14,
  partners: 9,
};

function ImpactView({ members, sponsors, partners }: ImpactData) {
  return (
    <section aria-label="Impact" className="flex-1 overflow-x-clip">
      <Container className="relative py-16 md:py-24">
        <div className="border-line flex flex-col justify-between gap-6 border-b pb-8 md:flex-row md:items-end">
          <div>
            <Eyebrow lineClass="bg-primary" label="Faith, made visible" />
            <h2 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
              Good things happen
              <br />
              when we show up.
            </h2>
          </div>

          <p className="text-muted-foreground max-w-xs text-sm leading-[1.7] md:text-right">
            Every figure reflects active members, project backers, and ministry partners.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 lg:mt-10 lg:grid-cols-12">
          {/* Primary metric card */}
          <Card variant="red" className="justify-between border-0 p-0 lg:col-span-7">
            <CardHeader className="px-6 pt-6 sm:px-8 sm:pt-8">
              <div className="flex items-center gap-2 text-[10px] font-medium tracking-[0.14em] text-white/85 uppercase">
                <HiOutlineUsers className="size-4 text-white/90" aria-hidden="true" />
                <span>01 · Congregation</span>
              </div>
            </CardHeader>

            <CardContent className="px-6 py-10 sm:px-8 sm:py-14">
              <div className="flex items-end gap-2 leading-none font-medium tracking-[-0.04em] tabular-nums">
                <Counter
                  fromNumber={0}
                  number={members}
                  thousandSeparator=","
                  inViewMargin="-50px"
                  className="font-mono text-6xl sm:text-7xl lg:text-8xl"
                />
                {members > 0 && (
                  <span className="text-accent mb-1 font-serif text-4xl sm:text-5xl">+</span>
                )}
              </div>
              <p className="mt-4 max-w-sm text-sm text-white/85 sm:text-base">
                Members gathered across fellowship groups, youth discipleship, and Sunday worship.
              </p>
            </CardContent>

            <CardFooter className="justify-between border-white/15 bg-black/15 px-6 py-3.5 text-[11px] font-medium tracking-[0.12em] text-white/80 uppercase sm:px-8">
              <span>Active community</span>
              <span>Kudenda, Kaduna</span>
            </CardFooter>
          </Card>

          {/* Secondary stacked cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            <Card variant="border" className="justify-between p-0">
              <CardHeader className="px-6 pt-6">
                <div className="text-muted-foreground flex items-center gap-2 text-[10px] font-medium tracking-[0.14em] uppercase">
                  <HiOutlineAcademicCap className="text-primary size-4" aria-hidden="true" />
                  <span>02 · Projects</span>
                </div>
              </CardHeader>

              <CardContent className="px-6 py-5">
                <div className="block font-medium leading-none tracking-[-0.04em] tabular-nums">
                  <Counter
                    fromNumber={0}
                    number={sponsors}
                    thousandSeparator=","
                    inViewMargin="-50px"
                    className="font-mono text-4xl sm:text-5xl"
                    padStart
                    padLength={3}
                  />
                </div>
                <p className="text-muted-foreground max-w-sm mt-2 text-sm">
                  Sponsors backing our community &amp; outreach projects
                </p>
              </CardContent>

              <CardFooter className="text-muted-foreground bg-muted/40 px-6 py-3 text-[11px] font-medium tracking-[0.12em] uppercase">
                <span>Direct project support</span>
              </CardFooter>
            </Card>

            <Card variant="dark" className="justify-between border-0 p-0">
              <CardHeader className="px-6 pt-6">
                <div className="flex items-center gap-2 text-[10px] font-medium tracking-[0.14em] text-white/75 uppercase">
                  <HiOutlineHeart className="text-accent size-4" aria-hidden="true" />
                  <span>03 · Mission</span>
                </div>
              </CardHeader>

              <CardContent className="px-6 py-5">
                <div className="block font-medium leading-none tracking-[-0.04em] tabular-nums">
                  <Counter
                    fromNumber={0}
                    number={partners}
                    thousandSeparator=","
                    inViewMargin="-50px"
                    className="font-mono text-4xl text-white sm:text-5xl"
                    padStart
                    padLength={3}
                  />
                </div>
                <p className="mt-2 text-sm text-white/75">
                  Partners walking alongside us in service
                </p>
              </CardContent>

              <CardFooter className="border-white/10 bg-black/20 px-6 py-3 text-[11px] font-medium tracking-[0.12em] text-white/70 uppercase">
                <span className={cn("text-accent")}>Shared vision</span>
              </CardFooter>
            </Card>
          </div>
        </div>
      </Container>
    </section>
  );
}

async function ImpactData() {
  return <ImpactView {...stats} />;
}

export const ImpactHeroComponent = () => (
  <React.Suspense fallback={<ImpactView members={0} sponsors={0} partners={0} />}>
    <ImpactData />
  </React.Suspense>
);
