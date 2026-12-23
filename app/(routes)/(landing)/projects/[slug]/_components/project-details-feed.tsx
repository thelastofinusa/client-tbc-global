"use client";

import { CalendarDaysIcon } from "lucide-react";
import Image from "next/image";
import React from "react";
import { GoFlame } from "react-icons/go";
import { RiMapPinRangeLine } from "react-icons/ri";
import { QuickHero, QuickHeroSkeleton } from "~/app/(routes)/(landing)/_components/quick-hero";
import { Card } from "~/components/shadcn/card";
import { urlFor } from "~/sanity/lib/image";
import type { ProjectQueryResult } from "~/sanity/queries/project.query";
import { MainContent } from "./content";

const STATUS_LABELS: Record<NonNullable<ProjectQueryResult["status"]>, string> = {
  planned: "Planned",
  active: "Active",
  completed: "Completed",
  paused: "Paused",
};

function formatNairaCompact(amount?: number): string {
  if (amount == null || Number.isNaN(amount)) return "₦0";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    notation: amount >= 100_000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(amount);
}

function formatTimeline(timeline?: ProjectQueryResult["timeline"]): string | null {
  const start = timeline?.startDate ? new Date(timeline.startDate) : null;
  const end = timeline?.endDate ? new Date(timeline.endDate) : null;

  const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", year: "numeric" });

  if (start && end) return `${fmt(start)} – ${fmt(end)}`;
  if (start) return `Since ${fmt(start)}`;
  if (end) return `By ${fmt(end)}`;
  return null;
}

export function ProjectDetailsFeed({ slug }: { slug: string }) {
  const [project, setProject] = React.useState<ProjectQueryResult | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [notFoundState, setNotFoundState] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    setLoading(true);
    setNotFoundState(false);

    fetch(`/api/projects/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 404) {
          if (active) {
            setProject(null);
            setNotFoundState(true);
          }
          return null;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return (await res.json()) as { project?: ProjectQueryResult };
      })
      .then((data) => {
        if (!active || !data) return;
        setProject(data.project ?? null);
        if (!data.project) setNotFoundState(true);
      })
      .catch(() => {
        if (!active) return;
        setProject(null);
        setNotFoundState(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return <QuickHeroSkeleton />;
  }

  if (notFoundState || !project) {
    return (
      <section className="bg-secondary py-20 text-center">
        <h1 className="font-serif text-3xl font-extrabold">Project not found</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          This initiative may have been moved or removed.
        </p>
      </section>
    );
  }

  const statusLabel = project.status ? STATUS_LABELS[project.status] : "Active";
  const timelineLabel = formatTimeline(project.timeline);
  const bannerUrl = project.bannerImage
    ? urlFor(project.bannerImage).width(1600).height(800).auto("format").quality(85).url()
    : null;
  const bannerAlt = project.bannerImage?.alt || project.title || "Project banner";
  const raisedLabel = formatNairaCompact(project.progress?.raisedAmount);
  const goalLabel =
    project.progress?.goalAmount != null
      ? formatNairaCompact(project.progress.goalAmount)
      : "Open goal";
  const percentage = project.progress?.percentage ?? 0;
  const supportersCount = project.progress?.supportersCount ?? 0;

  return (
    <>
      <QuickHero
        eyebrow={`${project.category ?? "Project"} · ${statusLabel}`}
        title={project.title ?? "Untitled Project"}
        description={project.summary ?? ""}
        others={
          <Card
            variant="surface"
            className="flex flex-col gap-4 w-full p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium sm:text-sm">
                {project.location?.name && (
                  <span className="flex items-center gap-2">
                    <RiMapPinRangeLine className="text-primary size-4" />
                    {project.location.name}
                  </span>
                )}
                {project.location?.name && timelineLabel && <span>-</span>}
                {timelineLabel && (
                  <span className="flex items-center gap-2">
                    <CalendarDaysIcon className="text-primary size-4" />
                    {timelineLabel}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                <span className="flex items-center gap-1.5">
                  <strong className="text-foreground font-semibold">{raisedLabel}</strong> of{" "}
                  {goalLabel} ({percentage}%)
                </span>
                <span>-</span>
                <span>
                  {supportersCount} {supportersCount === 1 ? "partner" : "partners"}
                </span>
              </div>
            </div>
          </Card>
        }
        footer={
          bannerUrl && (
            <Card
              variant="shadow"
              className="relative aspect-[4/3] w-full overflow-hidden p-0 sm:aspect-[21/10]"
            >
              <Image
                src={bannerUrl}
                alt={bannerAlt}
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
                {project.code ?? "PRJ"} · {project.category ?? "Project"}
              </span>

              <div className="absolute inset-x-4 bottom-4 flex flex-col justify-between gap-2 text-white sm:inset-x-6 sm:bottom-5 sm:flex-row sm:items-end">
                <p className="font-serif text-lg leading-tight font-bold tracking-[-0.02em] sm:text-xl">
                  {bannerAlt}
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
