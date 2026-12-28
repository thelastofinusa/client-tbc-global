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
    <div className="flex-1 divide-y overflow-x-clip">
      <QuickHero
        eyebrow="Living Flames"
        title={
          <>
            A Generation Set Ablaze For{" "}
            <em className="text-primary not-italic">Christ.</em>
          </>
        }
        description="A Christ-centered family rooted in the Word, growing in purpose, and carrying His life beyond church walls."
        primaryAction={{
          label: "Service & visit times",
          href: "/services",
          variant: "default",
          icon: <ArrowUpRightIcon size={16} />,
        }}
        secondaryAction={{
          label: "See our projects",
          href: "/projects",
          variant: "outline",
        }}
        footer={{
          src: "/about-01.jpg",
          alt: "Faith that moves forward.",
          title: "Faith that moves forward.",
          caption: "Est. in Kudenda, Kaduna",
        }}
      />

      <AboutVisionComponent />
      <AboutStoryComponent />
      <AboutValuesComponent />
      <AboutPracticesComponent />
    </div>
  );
}
