"use client";

import { CalendarDaysIcon } from "lucide-react";
import React from "react";
import { RiMapPinRangeLine } from "react-icons/ri";
import { urlFor } from "~/sanity/lib/image";
import type { ProjectQueryResult } from "~/sanity/queries/project.query";
import { QuickHero, QuickHeroSkeleton } from "../../_components/quick-hero";
import { MainContent } from "../_components/content";

const STATUS_LABELS: Record<
  NonNullable<ProjectQueryResult["status"]>,
  string
> = {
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

function formatTimeline(
  timeline?: ProjectQueryResult["timeline"],
): string | null {
  const start = timeline?.startDate ? new Date(timeline.startDate) : null;
  const end = timeline?.endDate ? new Date(timeline.endDate) : null;

  const fmt = (d: Date) =>
    d.toLocaleDateString("en-US", { month: "short", year: "numeric" });

  if (start && end) return `${fmt(start)} – ${fmt(end)}`;
  if (start) return `Since ${fmt(start)}`;
  if (end) return `By ${fmt(end)}`;
  return null;
}

export function ProjectDetailsClient({ slug }: { slug: string }) {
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
        <h1 className="font-serif text-3xl font-extrabold">
          Project not found
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">
          This initiative may have been moved or removed.
        </p>
      </section>
    );
  }

  const statusLabel = project.status ? STATUS_LABELS[project.status] : "Active";
  const timelineLabel = formatTimeline(project.timeline);
  const bannerUrl = project.bannerImage
    ? urlFor(project.bannerImage)
        .width(project.bannerImage.asset?.metadata?.dimensions?.width ?? 1600)
        .height(project.bannerImage.asset?.metadata?.dimensions?.height ?? 800)
        .auto("format")
        .quality(85)
        .url()
    : null;
  const bannerAlt =
    project.bannerImage?.alt || project.title || "Project banner";
  const raisedLabel = formatNairaCompact(project.progress?.raisedAmount);
  const goalLabel =
    project.progress?.goalAmount != null
      ? formatNairaCompact(project.progress.goalAmount)
      : "Open goal";
  const percentage = project.progress?.percentage ?? 0;
  const supportersCount = project.progress?.supportersCount ?? 0;

  return (
    <main className="bg-background text-foreground divide-y">
      <QuickHero
        eyebrow={`${project.category ?? "Project"} · ${statusLabel}`}
        title={project.title ?? "Untitled Project"}
        description={project.summary ?? ""}
        metaCard={{
          items: [
            ...(project.location?.name
              ? [
                  {
                    icon: <RiMapPinRangeLine className="size-4" />,
                    label: project.location.name,
                    emphasis: true,
                  },
                ]
              : []),
            ...(timelineLabel
              ? [
                  {
                    icon: <CalendarDaysIcon className="size-4" />,
                    label: timelineLabel,
                  },
                ]
              : []),
          ],
          secondaryItems: [
            {
              label: (
                <>
                  <strong className="text-foreground font-semibold">
                    {raisedLabel}
                  </strong>{" "}
                  of {goalLabel} ({percentage}%)
                </>
              ),
              icon: null,
            },
            {
              label: `${supportersCount} ${supportersCount === 1 ? "partner" : "partners"}`,
              icon: null,
            },
          ],
        }}
        footer={
          bannerUrl
            ? {
                src: bannerUrl,
                alt: bannerAlt,
                title: bannerAlt,
                caption: `${project.code ?? "PRJ"} · ${project.category ?? "Project"}`,
              }
            : undefined
        }
      />

      <MainContent project={project} />
    </main>
  );
}
