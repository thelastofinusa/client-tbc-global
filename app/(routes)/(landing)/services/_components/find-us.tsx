/** biome-ignore-all lint/a11y/useAnchorContent: <explanation> */
import { ArrowUpRightIcon, MapPinIcon } from "lucide-react";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FramePanel,
} from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import { MapEmbed } from "~/components/shared/map";
import { siteConfig } from "~/config/site.config";

export const FindUs = () => {
  return (
    <section id="find-us" className="scroll-mt-20 py-14 md:py-20">
      <Container>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
          {/* Editorial copy frame */}
          <Frame stacked className="rounded-2xl lg:col-span-5">
            <FramePanel className="flex h-full flex-col justify-between gap-4 rounded-[20px] p-6 sm:p-8">
              <div>
                <Eyebrow label="Plan your visit" className="text-primary" />
                <h2 className="mt-4 font-serif text-4xl leading-[1.02] font-extrabold tracking-[-0.055em] sm:text-5xl">
                  There’s a seat
                  <br />
                  <span className="text-primary">waiting for you.</span>
                </h2>
                <FrameDescription className="mt-4 text-sm leading-[1.75]">
                  Join us in Kudenda, Kaduna. Arrive 10 to 15 minutes early so
                  we can welcome you, introduce you around, and help you feel
                  right at home.
                </FrameDescription>
              </div>

              <Button
                className="w-full sm:w-max"
                nativeButton={false}
                render={
                  <a
                    href={siteConfig.map.direction}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <span>Get directions</span>
                <ArrowUpRightIcon size={16} />
              </Button>
            </FramePanel>

            <FrameFooter className="text-muted-foreground flex-row items-center justify-between px-6 py-3.5 text-[10px] font-medium tracking-[0.12em] uppercase">
              <span className="flex items-center gap-1.5">
                <MapPinIcon
                  size={13}
                  className="text-primary shrink-0"
                  aria-hidden="true"
                />
                <span className="text-foreground">Kudenda, Kaduna</span>
              </span>
              <span>Open every week</span>
            </FrameFooter>
          </Frame>

          {/* Framed map panel */}
          <MapEmbed
            size="lg"
            frameClassName="lg:col-span-7"
            panelClassName="aspect-video lg:aspect-auto lg:min-h-[380px]"
            footer={
              <>
                <span>Map · Kudenda, Kaduna</span>
                <a
                  href={siteConfig.map.direction}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary inline-flex items-center gap-1 transition-opacity hover:opacity-80"
                >
                  <span>Open Maps</span>
                  <ArrowUpRightIcon size={12} aria-hidden="true" />
                </a>
              </>
            }
          />
        </div>
      </Container>
    </section>
  );
};
