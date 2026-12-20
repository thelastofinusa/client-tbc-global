import { ArrowUpRightIcon } from "lucide-react";
import type { Metadata } from "next";
import React from "react";
import { QuickHero } from "~/app/(routes)/(landing)/_components/quick-hero";
import { navItemsData } from "~/constants/navigation";
import { mockProjectCategories, mockProjects } from "~/lib/mock";
import { ProjectsCalloutComponent } from "./_components/callout";
import { Filters } from "./_components/filters";

const navItem = navItemsData("/projects");

export const metadata: Metadata = {
  title: navItem?.mobileLabel,
  description: navItem?.description,
  alternates: navItem?.alternates,
};

async function ProjectsList() {
  const projects = mockProjects;
  const categories = mockProjectCategories;

  return <Filters projects={projects} categories={categories} />;
}

export default function Projects() {
  return (
    <div className="flex-1 overflow-x-clip">
      <QuickHero
        eyebrow="Our Projects"
        title="Faith in action across our community."
        description="Every initiative is built to serve families in Kudenda and beyond through consistent care, practical support, and spiritual growth."
        primaryAction={{
          label: "Partner on a project",
          href: "/partner",
          variant: "red",
          icon: <ArrowUpRightIcon />,
        }}
        secondaryAction={{
          label: "Service & visit times",
          href: "/services",
          variant: "outline",
        }}
      />
      <React.Suspense fallback={<div className="min-h-96" />}>
        <ProjectsList />
      </React.Suspense>
      <ProjectsCalloutComponent />
    </div>
  );
}
