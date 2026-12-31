"use client";

import {
  ArrowUpRightIcon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  CircleDashedIcon,
  HeartHandshakeIcon,
  UsersIcon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import React from "react";
import { RiMapPinRangeLine } from "react-icons/ri";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
} from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import {
  type DetailGalleryItem,
  DetailMainContent,
} from "~/components/shared/detail-main-content";
import { NotFoundComp } from "~/components/shared/not-found";
import { urlFor } from "~/sanity/lib/image";
import type { ProjectQueryResult } from "~/sanity/queries/project.query";
import { QuickHero, QuickHeroSkeleton } from "../../_components/quick-hero";
import { SponsorProjectDialog } from "./_components/sponsor-dialog";

const STATUS_LABELS: Record<
  NonNullable<ProjectQueryResult["status"]>,
  string
> = {
  planned: "Planned",
  active: "Active",
  completed: "Completed",
  paused: "Paused",
};

function formatNaira(amount?: number): string {
  if (amount == null || Number.isNaN(amount)) return "₦0";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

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

function ProjectAside({
  project,
  locationName,
  partnerHref,
  isComplete,
}: {
  project: NonNullable<ProjectQueryResult>;
  locationName: string;
  partnerHref: Route | "/partner";
  isComplete: boolean;
}) {
  const milestones = project.progress?.milestones ?? [];
  const percentage = Math.max(
    0,
    Math.min(100, project.progress?.percentage ?? 0),
  );
  const supportersCount = project.progress?.supportersCount ?? 0;
  const raisedLabel = formatNaira(project.progress?.raisedAmount);
  const goalAmount = project.progress?.goalAmount;

  return (
    <>
      {/* Progress Frame */}
      <Frame stacked className="rounded-2xl">
        <FramePanel className="rounded-[20px] p-6">
          <FrameHeader className="flex-row items-center justify-between p-0">
            <span className="text-muted-foreground font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
              Project Progress
            </span>
            <span className="text-primary font-mono text-xl font-extrabold tabular-nums">
              {percentage}%
            </span>
          </FrameHeader>

          <div className="bg-muted mt-3 h-2 w-full overflow-hidden rounded-full">
            <div
              className="bg-primary h-full rounded-full transition-all"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="mt-5 flex items-baseline justify-between gap-2">
            {goalAmount != null ? (
              <div>
                <p className="font-mono text-2xl font-extrabold tracking-[-0.03em] tabular-nums">
                  {raisedLabel}
                </p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  raised of{" "}
                  <strong className="text-foreground">
                    {formatNaira(goalAmount)}
                  </strong>{" "}
                  goal
                </p>
              </div>
            ) : (
              <p className="font-mono text-2xl font-extrabold tracking-[-0.03em] tabular-nums">
                {percentage}%
                <span className="text-muted-foreground ml-1.5 font-sans text-xs font-normal">
                  complete
                </span>
              </p>
            )}

            <div className="text-muted-foreground flex items-center gap-1.5 font-mono text-[11px] font-semibold">
              <UsersIcon
                size={14}
                className="text-primary"
                aria-hidden="true"
              />
              <span>
                {supportersCount}+{" "}
                {supportersCount === 1 ? "partner" : "partners"}
              </span>
            </div>
          </div>

          {milestones.length > 0 && (
            <div className="border-border mt-6 border-t pt-5">
              <h3 className="text-muted-foreground font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                Key Milestones
              </h3>
              <ul className="mt-3.5 space-y-3">
                {milestones.map((milestone) => (
                  <li
                    key={milestone._key}
                    className="flex items-start gap-2.5 text-xs leading-relaxed"
                  >
                    {milestone.completed ? (
                      <CheckCircle2Icon
                        size={15}
                        className="text-primary mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <CircleDashedIcon
                        size={15}
                        className="text-muted-foreground mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={
                        milestone.completed
                          ? "text-foreground font-medium"
                          : "text-muted-foreground"
                      }
                    >
                      {milestone.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </FramePanel>

        <FrameFooter className="text-muted-foreground flex-row items-center justify-between px-6 py-3 text-[10px] font-medium tracking-[0.12em] uppercase">
          <span>{isComplete ? "Completed" : "Active"}</span>
          <span>{project.code ?? "Initiative"}</span>
        </FrameFooter>
      </Frame>

      {/* Support Frame */}
      {!isComplete && (
        <Frame stacked className="rounded-2xl">
          <FramePanel className="rounded-[20px] p-6">
            <FrameHeader className="flex-row items-center gap-2 p-0">
              <HeartHandshakeIcon className="size-4" aria-hidden="true" />
              <span className="font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                Support This Initiative
              </span>
            </FrameHeader>

            <h3 className="mt-3 font-serif text-xl leading-snug font-extrabold tracking-[-0.03em]">
              Partner with us on {project.code ?? "this project"}
            </h3>

            <FrameDescription className="mt-2 text-sm leading-relaxed">
              Give toward this project or volunteer your time with our team in{" "}
              {locationName}.
            </FrameDescription>
          </FramePanel>

          <FrameFooter className="flex-row gap-2 p-2">
            {project.slug ? (
              <SponsorProjectDialog
                projectSlug={project.slug}
                projectTitle={project.title ?? "This Project"}
                trigger={
                  <Button type="button" className="flex-1">
                    <span>Sponsor this project</span>
                    <ArrowUpRightIcon size={16} />
                  </Button>
                }
              />
            ) : (
              <Button
                nativeButton={false}
                render={<Link href={partnerHref} />}
                className="flex-1"
              >
                <span>Sponsor this project</span>
                <ArrowUpRightIcon size={16} />
              </Button>
            )}

            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/services" />}
              className="w-auto"
            >
              <span>Plan Visit</span>
            </Button>
          </FrameFooter>
        </Frame>
      )}
    </>
  );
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

  if (loading) return <QuickHeroSkeleton hasFooter />;

  if (notFoundState || !project) {
    return <NotFoundComp fullHeight={false} />;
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

  const raisedAmount = project.progress?.raisedAmount ?? 0;
  const goalAmount = project.progress?.goalAmount;
  const percentage = Math.max(
    0,
    Math.min(100, project.progress?.percentage ?? 0),
  );
  const isGoalReached =
    goalAmount != null && goalAmount > 0 && raisedAmount >= goalAmount;
  const isComplete = isGoalReached && percentage >= 100;

  const raisedLabel = formatNairaCompact(raisedAmount);
  const goalLabel =
    goalAmount != null ? formatNairaCompact(goalAmount) : "Open goal";
  const supportersCount = project.progress?.supportersCount ?? 0;
  const locationName = project.location?.name || "Kudenda, Kaduna";
  const partnerHref = project.slug
    ? (`/partner?project=${encodeURIComponent(project.slug)}` as Route)
    : "/partner";

  const gallery: DetailGalleryItem[] = (project.gallery ?? [])
    .filter((photo) => photo.asset)
    .map((photo) => ({
      _key: photo._key,
      src: urlFor(photo)
        .width(900)
        .height(675)
        .fit("crop")
        .auto("format")
        .url(),
      alt: photo.alt || project.title || "Project photo",
      caption: photo.caption,
    }));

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

      <DetailMainContent
        aboutHeading="What this project is about"
        about={
          project.about && project.about.length > 0
            ? { kind: "portableText", value: project.about }
            : undefined
        }
        purpose={
          project.purpose
            ? {
                heading: project.purpose.heading,
                description: project.purpose.description,
                objectives: project.purpose.objectives,
                footerRight: locationName,
              }
            : undefined
        }
        gallery={gallery}
        galleryHeading="Project Gallery"
        aside={
          <ProjectAside
            project={project}
            locationName={locationName}
            partnerHref={partnerHref}
            isComplete={isComplete}
          />
        }
      />
    </main>
  );
}
