/** biome-ignore-all lint/a11y/useAnchorContent: <explanation> */
import { ArrowUpRightIcon, MapPinIcon } from "lucide-react";
import { Button } from "~/components/shadcn/button";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import { MapEmbed } from "~/components/shared/map";
import { siteConfig } from "~/config/site.config";

export const FindUs = () => {
  return (
    <section id="find-us" className="bg-secondary scroll-mt-20 py-14 md:py-20">
      <Container>
        <div className="border-line bg-border grid gap-px overflow-hidden rounded-sm border lg:grid-cols-[0.85fr_1.15fr]">
          {/* Editorial copy panel */}
          <div className="bg-card flex flex-col justify-between p-6 sm:p-8 lg:p-10">
            <div>
              <Eyebrow label="Plan your visit" className="text-primary" />
              <h2 className="mt-4 font-serif text-4xl leading-[1.02] font-extrabold tracking-[-0.055em] sm:text-5xl">
                There’s a seat
                <br />
                <span className="text-primary">waiting for you.</span>
              </h2>
              <p className="text-muted-foreground mt-4 text-sm leading-[1.75]">
                Join us in Kudenda, Kaduna. Arrive 10 to 15 minutes early so we can welcome you,
                introduce you around, and help you feel right at home.
              </p>
            </div>

            <div className="border-line mt-8 border-t pt-5">
              <div className="flex items-start justify-between gap-4">
                <p className="text-foreground mt-1 flex items-center gap-1.5 text-sm font-semibold">
                  <MapPinIcon size={14} className="text-primary shrink-0" aria-hidden="true" />
                  <span>Kudenda, Kaduna</span>
                </p>
              </div>

              <Button
                variant="red"
                size="lg"
                className="mt-5 w-full rounded-sm sm:w-auto"
                nativeButton={false}
                render={
                  <a href={siteConfig.map.direction} target="_blank" rel="noopener noreferrer" />
                }
              >
                <span>Get directions</span>
                <ArrowUpRightIcon size={15} />
              </Button>
            </div>
          </div>

          {/* Framed map panel */}
          <div className="bg-navy relative flex flex-col">
            <div className="aspect-video w-full flex-1 lg:aspect-auto lg:min-h-[360px]">
              <MapEmbed />
            </div>

            <div className="flex items-center justify-between border-b border-white/15 px-4 py-2.5">
              <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-white/75 uppercase">
                Map · Kudenda, Kaduna
              </span>
              <a
                href={siteConfig.map.direction}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent inline-flex items-center gap-1 font-mono text-[10px] font-bold tracking-[0.16em] uppercase hover:underline"
              >
                <span>Open Maps</span>
                <ArrowUpRightIcon size={12} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};
