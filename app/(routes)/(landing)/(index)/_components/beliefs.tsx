import { Image } from "keltra/image/next";
import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { RiMapPinRangeLine } from "react-icons/ri";
import {
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
} from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

export const BeliefsHeroComponent = () => {
  return (
    <section
      aria-label="Beliefs"
      className="bg-secondary relative flex-1 overflow-x-clip"
    >
      <Container className="py-16 md:py-24">
        {/* Broadsheet masthead */}
        <div className="border-line flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <Eyebrow lineClass="bg-primary" label="Who we are" />
            <h2 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
              More Than A Gathering.
              <br />A Generation <span className="text-primary">Becoming.</span>
            </h2>
          </div>

          <Button
            variant="dark"
            size="lg"
            nativeButton={false}
            render={<Link href="/about" />}
            className="w-fit"
          >
            <span>See the rest of our story</span>
            <ChevronRightIcon />
          </Button>
        </div>

        {/* Full-bleed plate + joined Mission/Vision broadsheet ledger */}
        <div className="mt-8 md:mt-10">
          <Frame stacked spacing="default" className="rounded-2xl shadow-2xl">
            {/* Photograph panel */}
            <FramePanel className="relative aspect-video max-h-135 w-full overflow-hidden rounded-[20px] p-0">
              <Image
                src="/home-02.jpg"
                alt="Friends celebrating together at a long table"
                fill
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/35 via-transparent to-transparent"
              />
            </FramePanel>

            {/* Docked caption strip */}
            <FramePanel className="flex flex-col justify-between gap-3 rounded-[20px] px-6 py-4 sm:flex-row sm:items-center sm:px-8">
              <p className="text-muted-foreground max-w-xl text-sm leading-[1.7]">
                We are The Burning Church Global, a Christ centred family
                raising a generation rooted in the Word, formed in Christ, and
                set ablaze to reflect Him everywhere.
              </p>
              <span className="text-foreground flex shrink-0 items-center gap-2 text-[10px] font-semibold tracking-[0.12em] uppercase">
                <RiMapPinRangeLine
                  size={14}
                  className="text-primary"
                  aria-hidden="true"
                />
                Kudenda, Kaduna
              </span>
            </FramePanel>

            {/* Joined Mission & Vision columns */}
            <FramePanel className="grid grid-cols-1 divide-y rounded-[20px] p-0 md:grid-cols-2 md:divide-x md:divide-y-0">
              <div className="bg-card flex flex-col justify-between">
                <FrameHeader className="px-6 pt-7 sm:px-8 sm:pt-8">
                  <Eyebrow
                    label="01 · Mission"
                    className="text-primary"
                    lineClass="bg-border"
                  />
                </FrameHeader>

                <div className="px-6 pb-7 sm:px-8 sm:pb-8">
                  <p className="font-serif text-2xl leading-[1.12] font-extrabold tracking-[-0.045em] sm:text-3xl lg:text-4xl">
                    Love God. Serve people.
                    <br />
                    Transform our community.
                  </p>
                  <FrameDescription className="mt-4 max-w-md text-sm leading-[1.7]">
                    Grounded in everyday obedience—showing up for neighbors,
                    families, and the city around us.
                  </FrameDescription>
                </div>
              </div>

              <div className="bg-primary text-primary-foreground flex flex-col justify-between">
                <FrameHeader className="px-6 pt-7 sm:px-8 sm:pt-8">
                  <Eyebrow
                    label="02 · Vision"
                    className="text-primary-foreground/85"
                    lineClass="bg-primary-foreground/30"
                  />
                </FrameHeader>

                <div className="px-6 pb-7 sm:px-8 sm:pb-8">
                  <p className="font-serif text-2xl leading-[1.12] font-extrabold tracking-[-0.045em] sm:text-3xl lg:text-4xl">
                    To raise a generation
                    <br />
                    burning with purpose.
                  </p>
                  <FrameDescription className="text-primary-foreground/85 mt-4 max-w-md text-sm leading-[1.7]">
                    Discipleship that outlasts Sunday—shaping conviction,
                    character, and leadership.
                  </FrameDescription>
                </div>
              </div>
            </FramePanel>
          </Frame>
        </div>
      </Container>
    </section>
  );
};
