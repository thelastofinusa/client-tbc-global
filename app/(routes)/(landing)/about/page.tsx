import { Image } from "keltra/image/next";
import { ArrowUpRightIcon } from "lucide-react";
import type { Metadata } from "next";
import { RiMapPinRangeLine } from "react-icons/ri";
import { Card } from "~/components/shadcn/card";
import { navItemsData } from "~/constants/navigation";
import { QuickHero } from "../_components/quick-hero";
import { AboutPracticesComponent } from "./_components/practices";
import { AboutStoryComponent } from "./_components/story";
import { AboutValuesComponent } from "./_components/values";
import { AboutVisionComponent } from "./_components/vision";

const navItem = navItemsData("/about");

export const metadata: Metadata = {
  title: navItem?.mobileLabel,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

export default function About() {
  return (
    <div className="flex-1 overflow-x-clip">
      <QuickHero
        eyebrow="About the church"
        title={
          <>
            Our roots run deep.
            <br />
            Our future is <em className="text-primary not-italic">on fire.</em>
          </>
        }
        description="The Burning Church began with a simple belief: the love we experience in church should be the love we carry into the world."
        primaryAction={{
          label: "Service & visit times",
          href: "/services",
          variant: "red",
          icon: <ArrowUpRightIcon size={16} />,
        }}
        secondaryAction={{
          label: "See our projects",
          href: "/projects",
          variant: "outline",
        }}
        footer={
          <Card
            variant="shadow"
            className="relative aspect-[4/3] w-full overflow-hidden p-0 sm:aspect-[21/10]"
          >
            <Image
              src="/about.avif"
              alt="Faith that moves forward."
              className="pointer-events-none absolute inset-0 size-full object-cover object-[center_42%] max-md:object-[57%_center]"
              fill
              loading="eager"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/60 via-black/15 to-transparent"
            />
            <div className="absolute inset-x-4 bottom-4 flex flex-col justify-between gap-1 text-white sm:inset-x-6 sm:bottom-5 sm:flex-row sm:items-end">
              <p className="font-serif text-lg font-bold tracking-[-0.02em] sm:text-xl">
                Faith that moves forward.
              </p>
              <p className="text-[11px] tracking-[0.14em] text-white/80 uppercase">
                Est. in Kudenda, Kaduna
              </p>
            </div>
          </Card>
        }
      />

      <AboutVisionComponent />
      <AboutStoryComponent />
      <AboutValuesComponent />
      <AboutPracticesComponent />
    </div>
  );
}
