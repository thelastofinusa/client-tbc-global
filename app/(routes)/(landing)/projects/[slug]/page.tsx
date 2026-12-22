import { CalendarDaysIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import React from "react";
import { GoFlame } from "react-icons/go";
import { RiMapPinRangeLine } from "react-icons/ri";
import { QuickHero } from "~/app/(routes)/(landing)/_components/quick-hero";
import { Card } from "~/components/shadcn/card";
import { mockProjects, type ProjectItem } from "~/lib/mock";
import { MainContent } from "../_components/content";

export async function generateStaticParams() {
  try {
    const projects = mockProjects;
    if (projects.length > 0) {
      return projects.map((project) => ({ slug: project.slug }));
    }
  } catch (err) {
    console.error("Could not list projects for static params:", err);
  }
  // Cache Components needs at least one param to validate the route. This
  // placeholder renders "not found"; real projects load on demand.
  return [{ slug: "_" }];
}

export async function getProjectBySlug(slug: string): Promise<ProjectItem | undefined> {
  const projects = mockProjects;
  return projects.find((project) => project.slug === slug);
}

export async function generateMetadata(props: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}` },
  };
}

async function ProjectDetailsContent(props: { params: PageProps<"/projects/[slug]">["params"] }) {
  const { slug } = await props.params;
  const project = await getProjectBySlug(slug);

  if (!project) notFound();

  return (
    <>
      <QuickHero
        eyebrow={`${project.category} · ${project.status}`}
        title={project.title}
        description={project.summary}
        others={
          <Card
            variant="surface"
            className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium sm:text-sm">
                <span className="flex items-center gap-2">
                  <RiMapPinRangeLine className="text-primary size-4" />
                  {project.location}
                </span>
                <span>-</span>
                {project.timeline && (
                  <span className="flex items-center gap-2">
                    <CalendarDaysIcon className="text-primary size-4" />
                    {project.timeline}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                <span className="flex items-center gap-1.5">
                  <strong className="text-foreground font-semibold">
                    {project.progress.raisedLabel}
                  </strong>{" "}
                  of {project.progress.goalLabel} ({project.progress.percentage}%)
                </span>
                <span>-</span>
                <span>{project.progress.supportersCount} partners</span>
              </div>
            </div>
          </Card>
        }
        footer={
          project.bannerImage && (
            <Card
              variant="shadow"
              className="relative aspect-[4/3] w-full overflow-hidden p-0 sm:aspect-[21/10]"
            >
              <Image
                src={project.bannerImage}
                alt={project.bannerAlt}
                className="pointer-events-none absolute inset-0 size-full object-cover object-[center_42%] max-md:object-[57%_center]"
                fill
                loading="eager"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/60 via-black/15 to-transparent"
              />

              <span className="bg-navy absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-white uppercase sm:top-5 sm:left-5">
                <GoFlame size={13} className="text-accent" />
                {project.code} · {project.category}
              </span>

              <div className="absolute inset-x-4 bottom-4 flex flex-col justify-between gap-2 text-white sm:inset-x-6 sm:bottom-5 sm:flex-row sm:items-end">
                <p className="font-serif text-lg leading-tight font-bold tracking-[-0.02em] sm:text-xl">
                  {project.bannerAlt}
                </p>
              </div>
            </Card>
          )
        }
      />
      <MainContent project={project} />
    </>
  );
}

export default function ProjectDetailsPage(props: PageProps<"/projects/[slug]">) {
  return (
    <main className="bg-background text-foreground">
      <React.Suspense fallback={null}>
        <ProjectDetailsContent params={props.params} />
      </React.Suspense>
    </main>
  );
}
