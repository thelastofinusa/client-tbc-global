import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FramePanel,
} from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

export const ProjectsCalloutComponent = () => {
  return (
    <section aria-label="Partner with us" className="py-16 md:py-24">
      <Container>
        <Frame stacked className="rounded-2xl">
          <FramePanel className="bg-primary text-primary-foreground border-primary/40 flex flex-col items-start justify-between gap-8 rounded-[20px] p-6 sm:p-8 lg:flex-row lg:items-end lg:p-10">
            <div className="max-w-xl">
              <Eyebrow
                label="Build with us"
                className="text-primary-foreground/85"
                lineClass="bg-primary-foreground/30"
              />

              <h2 className="mt-4 font-serif text-3xl leading-[1.04] font-extrabold tracking-[-0.05em] sm:text-4xl md:text-5xl">
                Want to sponsor a drive or volunteer on the ground?
              </h2>
              <FrameDescription className="text-primary-foreground/85 mt-4 max-w-md text-sm leading-[1.7]">
                Reach out through our partnership page to pledge recurring
                support or coordinate a visit in Kudenda, Kaduna.
              </FrameDescription>
            </div>

            <Button
              variant="secondary"
              size="lg"
              nativeButton={false}
              render={<Link href="/partner" />}
              className="shrink-0"
            >
              <span>Become a Partner</span>
              <ArrowRightIcon size={16} />
            </Button>
          </FramePanel>

          <FrameFooter className="text-muted-foreground flex-row items-center justify-between px-6 py-3.5 text-[10px] font-medium tracking-[0.12em] uppercase">
            <span>Sponsorship &amp; Outreach</span>
            <span>Kudenda, Kaduna</span>
          </FrameFooter>
        </Frame>
      </Container>
    </section>
  );
};
