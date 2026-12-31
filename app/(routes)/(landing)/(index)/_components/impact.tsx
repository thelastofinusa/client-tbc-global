import { unstable_rethrow } from "next/navigation";
import React from "react";
import {
  HiOutlineAcademicCap,
  HiOutlineHeart,
  HiOutlineUsers,
} from "react-icons/hi2";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import { Container } from "~/components/shared/container";
import { Counter } from "~/components/shared/counter";
import { Eyebrow } from "~/components/shared/eyebrow";
import { getImpactCounts } from "~/lib/dashboard/data";

interface ImpactData {
  members: number;
  sponsors: number;
  partners: number;
}

function ImpactView({ members, sponsors, partners }: ImpactData) {
  return (
    <section aria-label="Impact" className="flex-1 overflow-x-clip">
      <Container className="relative py-16 md:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow lineClass="bg-primary" label="Faith, made visible" />
            <h2 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
              Good things happen
              <br />
              when we show up.
            </h2>
          </div>

          <p className="text-muted-foreground max-w-xs text-sm leading-relaxed md:text-right">
            Every figure reflects active members, project backers, and ministry
            partners.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 lg:mt-10 lg:grid-cols-12">
          {/* Primary metric: stacked hero frame */}
          <Frame stacked className="rounded-2xl lg:col-span-7">
            <FramePanel className="bg-primary text-primary-foreground border-primary/40 flex flex-col justify-between gap-8 rounded-[20px] p-6">
              <FrameHeader className="p-0">
                <div className="text-primary-foreground/80 flex items-center gap-2 text-[10px] font-medium tracking-[0.14em] uppercase">
                  <HiOutlineUsers className="size-4" aria-hidden="true" />
                  <span>01 · Congregation</span>
                </div>
              </FrameHeader>

              <div className="my-2">
                <div className="flex items-end gap-2 leading-none font-medium tracking-[-0.04em] tabular-nums">
                  <Counter
                    fromNumber={0}
                    number={members}
                    thousandSeparator=","
                    inViewMargin="-50px"
                    className="font-mono text-6xl sm:text-7xl lg:text-8xl"
                  />
                  {members > 0 && (
                    <span className="text-primary-foreground/80 mb-2 font-serif text-4xl font-bold sm:text-5xl">
                      +
                    </span>
                  )}
                </div>
                <FrameDescription className="text-primary-foreground/85 mt-4 max-w-sm text-sm">
                  Members gathered across fellowship groups, youth discipleship,
                  and Sunday worship.
                </FrameDescription>
              </div>
            </FramePanel>

            <FrameFooter className="flex-row items-center justify-between px-6 py-3.5 text-[10px] font-medium tracking-[0.12em] uppercase">
              <span>Active community</span>
              <span>Kudenda, Kaduna</span>
            </FrameFooter>
          </Frame>

          {/* Secondary metrics: dense ledger rail */}
          <Frame className="rounded-2xl lg:col-span-5">
            <FramePanel className="flex flex-col justify-between gap-4 rounded-[20px] p-6">
              <FrameHeader className="flex-row items-center justify-between p-0">
                <div className="text-muted-foreground flex items-center gap-2 text-[10px] font-medium tracking-[0.14em] uppercase">
                  <HiOutlineAcademicCap
                    className="text-primary size-4"
                    aria-hidden="true"
                  />
                  <span>02 · Projects</span>
                </div>
                <span className="text-muted-foreground font-mono text-[10px] tracking-[0.12em] uppercase">
                  Direct support
                </span>
              </FrameHeader>

              <div className="flex items-baseline justify-between gap-4">
                <Counter
                  fromNumber={0}
                  number={sponsors}
                  thousandSeparator=","
                  inViewMargin="-50px"
                  className="text-foreground font-mono text-4xl font-medium tracking-[-0.04em] tabular-nums sm:text-5xl"
                  padStart
                  padLength={2}
                />
                <FrameTitle className="text-muted-foreground text-right text-xs font-normal">
                  Sponsors backing outreach
                </FrameTitle>
              </div>
            </FramePanel>

            <FramePanel className="flex flex-col justify-between gap-4 rounded-[20px] p-6">
              <FrameHeader className="flex-row items-center justify-between p-0">
                <div className="text-muted-foreground flex items-center gap-2 text-[10px] font-medium tracking-[0.14em] uppercase">
                  <HiOutlineHeart
                    className="text-primary size-4"
                    aria-hidden="true"
                  />
                  <span>03 · Mission</span>
                </div>
                <span className="text-primary font-mono text-[10px] tracking-[0.12em] uppercase">
                  Shared vision
                </span>
              </FrameHeader>

              <div className="flex items-baseline justify-between gap-4">
                <Counter
                  fromNumber={0}
                  number={partners}
                  thousandSeparator=","
                  inViewMargin="-50px"
                  className="text-foreground font-mono text-4xl font-medium tracking-[-0.04em] tabular-nums sm:text-5xl"
                  padStart
                  padLength={2}
                />
                <FrameTitle className="text-muted-foreground text-right text-xs font-normal">
                  Partners in service
                </FrameTitle>
              </div>
            </FramePanel>
          </Frame>
        </div>
      </Container>
    </section>
  );
}

async function ImpactData() {
  try {
    const counts = await getImpactCounts();
    return (
      <ImpactView
        members={counts.members}
        sponsors={counts.sponsors}
        partners={counts.partners}
      />
    );
  } catch (error) {
    // Let Next.js's prerender/dynamic control-flow errors bubble up.
    unstable_rethrow(error);
    console.error("Failed to load impact counts:", error);
    return <ImpactView members={0} sponsors={0} partners={0} />;
  }
}

export const ImpactHeroComponent = () => (
  <React.Suspense
    fallback={<ImpactView members={0} sponsors={0} partners={0} />}
  >
    <ImpactData />
  </React.Suspense>
);
