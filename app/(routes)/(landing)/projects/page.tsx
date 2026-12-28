import { ArrowUpRightIcon } from "lucide-react";
import type { Metadata } from "next";
import { QuickHero } from "~/app/(routes)/(landing)/_components/quick-hero";
import { navItemsData } from "~/constants/navigation";
import { ProjectsCalloutComponent } from "./_components/callout";
import { ProjectsFeed } from "./_components/projects-feed";

const navItem = navItemsData("/projects");

export const metadata: Metadata = {
  title: navItem?.mobileLabel,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

export default function Projects() {
  return (
    <div className="flex-1 divide-y overflow-x-clip">
      <QuickHero
        eyebrow="Our Projects"
        title="Faith in action across our community."
        description="Every initiative is built to serve families in Kudenda and beyond through consistent care, practical support, and spiritual growth."
        primaryAction={{
          label: "Partner on a project",
          href: "/partner",
          variant: "default",
          icon: <ArrowUpRightIcon />,
        }}
        secondaryAction={{
          label: "Service & visit times",
          href: "/services",
          variant: "outline",
        }}
      />
      <ProjectsFeed />
      <ProjectsCalloutComponent />
    </div>
  );
}
