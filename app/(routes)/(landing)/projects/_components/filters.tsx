/** biome-ignore-all lint/performance/noImgElement: ignore */
"use client";

import { cn } from "cn";
import { ArrowUpRightIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { IoMdCheckmarkCircleOutline } from "react-icons/io";
import { RiMapPinRangeLine } from "react-icons/ri";
import { Card, CardContent, CardFooter, CardHeader } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import { urlFor } from "~/sanity/lib/image";
import type { ProjectCategoryItem, ProjectQueryResult } from "~/sanity/queries/project.query";

const RADIUS = 18;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const STATUS_META: Record<
  NonNullable<ProjectQueryResult["status"]>,
  { label: string; dotClass: string }
> = {
  planned: { label: "Planned", dotClass: "bg-gold" },
  active: { label: "Active", dotClass: "bg-green" },
  completed: { label: "Completed", dotClass: "bg-navy" },
  paused: { label: "Paused", dotClass: "bg-primary" },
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

function formatTimeline(timeline?: ProjectQueryResult["timeline"]): string {
  const start = timeline?.startDate ? new Date(timeline.startDate) : null;
  const end = timeline?.endDate ? new Date(timeline.endDate) : null;

  const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", year: "numeric" });

  if (start && end) return `${fmt(start)} – ${fmt(end)}`;
  if (start) return `Since ${fmt(start)}`;
  if (end) return `By ${fmt(end)}`;
  return "Schedule TBD";
}

function RadialProgress({ percentage }: { percentage: number }) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const strokeDashoffset = CIRCUMFERENCE - (clamped / 100) * CIRCUMFERENCE;

  return (
    <div className="relative flex size-12 shrink-0 items-center justify-center">
      <svg viewBox="0 0 44 44" className="size-12 -rotate-90" aria-hidden="true">
        <circle
          cx="22"
          cy="22"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          className="text-muted"
        />
        <circle
          cx="22"
          cy="22"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={strokeDashoffset}
          className="text-primary transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-[10px] font-bold tabular-nums">
        {clamped}%
      </span>
    </div>
  );
}

function ProjectLedgerCard({ project }: { project: ProjectQueryResult }) {
  const milestones = project.progress?.milestones ?? [];
  const completedMilestones = milestones.filter((m) => m.completed).length;
  const totalMilestones = milestones.length;

  const thumbSrc = project.bannerImage
    ? urlFor(project.bannerImage).width(160).height(160).fit("crop").auto("format").url()
    : undefined;
  const thumbAlt = project.bannerImage?.alt || project.title || "Project banner";
  const statusInfo = project.status ? STATUS_META[project.status] : STATUS_META.active;
  const percentage = project.progress?.percentage ?? 0;
  const supportersCount = project.progress?.supportersCount ?? 0;
  const raisedLabel = formatNairaCompact(project.progress?.raisedAmount);
  const goalLabel =
    project.progress?.goalAmount != null
      ? formatNairaCompact(project.progress.goalAmount)
      : "Open goal";

  return (
    <Card
      variant="border"
      className="group bg-card relative flex h-full flex-col gap-0 overflow-visible rounded-2xl p-0 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
    >
      {/* Top Dossier Strip */}
      <CardHeader className="border-line relative flex w-full flex-row items-center justify-between gap-2 space-y-0 border-b border-dashed px-6 pt-5 pb-4">
        <span
          aria-hidden="true"
          className="bg-secondary group-hover:bg-primary transition-colors duration-300 ease-out border-line pointer-events-none absolute top-full -left-2.5 z-10 size-5 -translate-y-1/2 rounded-full border"
        />
        <span
          aria-hidden="true"
          className="bg-secondary group-hover:bg-primary transition-colors duration-300 ease-out border-line pointer-events-none absolute top-full -right-2.5 z-10 size-5 -translate-y-1/2 rounded-full border"
        />

        <div className="flex min-w-0 items-center gap-2.5">
          <span className="bg-navy text-accent shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider">
            {project.code ?? "PRJ"}
          </span>
          {project.category && (
            <Eyebrow
              label={project.category}
              className="text-muted-foreground truncate"
              line={false}
            />
          )}
        </div>

        <span className="text-foreground/80 inline-flex shrink-0 items-center gap-1.5 text-[11px] font-semibold">
          <span className={cn("size-2 rounded-full", statusInfo.dotClass)} />
          {statusInfo.label}
        </span>
      </CardHeader>

      {/* Main Body + Specimen Photo */}
      <CardContent className="flex flex-1 flex-col px-6 pt-6 pb-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {project.location?.name && (
              <div className="text-muted-foreground flex items-center gap-1 text-[11px] font-medium">
                <RiMapPinRangeLine size={12} className="text-primary shrink-0" />
                <span className="truncate">{project.location.name}</span>
              </div>
            )}

            <h2 className="mt-1.5 font-serif text-2xl leading-snug line-clamp-1 font-extrabold tracking-[-0.03em] md:text-3xl">
              {project.slug ? (
                <Link
                  href={`/projects/${project.slug}`}
                  className="group-hover:text-primary transition-colors before:absolute before:inset-0"
                >
                  {project.title}
                </Link>
              ) : (
                project.title
              )}
            </h2>
          </div>

          {thumbSrc && (
            <div className="bg-navy border-line relative size-16 shrink-0 rotate-2 overflow-hidden rounded-lg border-2 shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:rotate-0">
              <Image
                src={thumbSrc}
                alt={thumbAlt}
                width={project.bannerImage?.asset?.metadata?.dimensions?.width}
                height={project.bannerImage?.asset?.metadata?.dimensions?.height}
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
            </div>
          )}
        </div>

        {project.summary && (
          <p className="text-muted-foreground mt-3.5 line-clamp-3 text-sm leading-relaxed">
            {project.summary}
          </p>
        )}
      </CardContent>

      {/* Bottom Ledger Metric + Action pinned to bottom */}
      <CardFooter className="mt-auto flex w-full flex-col items-stretch gap-4 px-6 rounded-b-[20px]">
        <div className="bg-muted border-line flex items-center justify-between gap-3 rounded-xl border p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <RadialProgress percentage={percentage} />
            <div className="min-w-0">
              <p className="truncate font-mono text-base font-extrabold tracking-[-0.02em]">
                {raisedLabel}
              </p>
              <p className="text-muted-foreground truncate text-[11px]">
                of {goalLabel} · {supportersCount} {supportersCount === 1 ? "partner" : "partners"}
              </p>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <span className="text-foreground/80 inline-flex items-center gap-1 text-[11px] font-semibold">
              <IoMdCheckmarkCircleOutline size={12} className="text-green" />
              {completedMilestones}/{totalMilestones}
            </span>
            <p className="text-muted-foreground text-[10px] tracking-wider uppercase">Milestones</p>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-muted-foreground font-mono text-[11px]">
            {formatTimeline(project.timeline)}
          </span>
          <span className="text-primary group-hover:text-maroon inline-flex items-center gap-1 transition-colors">
            <span>Open dossier</span>
            <ArrowUpRightIcon
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </div>
      </CardFooter>
    </Card>
  );
}

export const Filters = ({
  projects,
  categories,
}: {
  projects: ProjectQueryResult[];
  categories: ProjectCategoryItem[];
}) => {
  const [selectedSlug, setSelectedSlug] = React.useState<string>("all");

  const uniqueCategories = React.useMemo(() => {
    const seen = new Set<string>();
    return categories.filter((cat) => {
      if (!cat.slug || seen.has(cat.slug)) return false;
      seen.add(cat.slug);
      return true;
    });
  }, [categories]);

  const filteredProjects =
    selectedSlug === "all"
      ? projects
      : projects.filter((project) => project.categorySlug === selectedSlug);

  return (
    <section className="py-14 md:py-20 bg-secondary">
      <Container>
        <div className="border-line flex flex-col justify-between gap-4 pb-6 sm:flex-row sm:items-center">
          <div>
            <span className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
              Filter initiatives
            </span>
            <p className="text-muted-foreground mt-1 text-sm">
              Showing {filteredProjects.length}{" "}
              {filteredProjects.length === 1 ? "project" : "projects"}
            </p>
          </div>

          <div role="tablist" aria-label="Project categories" className="flex flex-wrap gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={selectedSlug === "all"}
              onClick={() => setSelectedSlug("all")}
              className={cn(
                "rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
                selectedSlug === "all"
                  ? "bg-navy border-navy text-white"
                  : "border-line bg-card text-foreground/80 hover:border-foreground/30 hover:text-foreground",
              )}
            >
              All
            </button>

            {uniqueCategories.map((category) => {
              const active = selectedSlug === category.slug;
              return (
                <button
                  key={category._id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedSlug(category.slug)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
                    active
                      ? "bg-navy border-navy text-white"
                      : "border-line bg-card text-foreground/80 hover:border-foreground/30 hover:text-foreground",
                  )}
                >
                  {category.title}
                </button>
              );
            })}
          </div>
        </div>
      </Container>

      <Container size="lg">
        {filteredProjects.length === 0 && (
          <p className="text-muted-foreground mt-10 text-center text-sm">
            New projects are on the way. Check back soon.
          </p>
        )}
        <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectLedgerCard key={project._id} project={project} />
          ))}
        </div>
      </Container>
    </section>
  );
};
