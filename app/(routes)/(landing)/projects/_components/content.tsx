/** biome-ignore-all lint/performance/noImgElement: ignore */
/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
import { PortableText } from "@portabletext/react";
import {
  ArrowUpRightIcon,
  CheckCircle2Icon,
  CircleDashedIcon,
  HeartHandshakeIcon,
  TargetIcon,
  UsersIcon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import type React from "react";
import { Button } from "~/components/shadcn/button";
import { Card } from "~/components/shadcn/card";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import { urlFor } from "~/sanity/lib/image";
import type { ProjectQueryResult } from "~/sanity/queries/project.query"; // adjust path if needed

function formatNaira(amount?: number): string {
  if (amount == null || Number.isNaN(amount)) return "₦0";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const MainContent: React.FC<{ project: ProjectQueryResult }> = ({ project }) => {
  const gallery = project.gallery ?? [];
  const objectives = project.purpose?.objectives ?? [];
  const milestones = project.progress?.milestones ?? [];
  const percentage = Math.max(0, Math.min(100, project.progress?.percentage ?? 0));
  const supportersCount = project.progress?.supportersCount ?? 0;
  const raisedLabel = formatNaira(project.progress?.raisedAmount);
  const raisedAmount = project.progress?.raisedAmount ?? 0;
  const goalAmount = project.progress?.goalAmount;
  const isGoalReached = goalAmount != null && goalAmount > 0 && raisedAmount >= goalAmount;
  const isComplete = isGoalReached && percentage >= 100;
  const locationName = project.location?.name || "Kudenda, Kaduna";
  const partnerHref = project.slug
    ? (`/partner?project=${encodeURIComponent(project.slug)}` as Route)
    : "/partner";

  return (
    <section className="bg-secondary py-12 md:py-16">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start xl:gap-14">
          {/* Left Column: About, Purpose & Gallery */}
          <div className="space-y-12">
            {/* What It's About */}
            {project.about && project.about.length > 0 && (
              <div>
                <Eyebrow label="Overview" className="text-primary" />
                <h2 className="mt-2 font-serif text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
                  What this project is about
                </h2>
                <div className="text-foreground/85 mt-4 space-y-4 text-base leading-relaxed">
                  <PortableText
                    value={project.about}
                    components={{
                      block: {
                        normal: ({ children }) => <p>{children}</p>,
                        h2: ({ children }) => (
                          <h3 className="text-foreground mt-6 font-serif text-2xl font-bold">
                            {children}
                          </h3>
                        ),
                        h3: ({ children }) => (
                          <h4 className="text-foreground mt-5 font-serif text-xl font-bold">
                            {children}
                          </h4>
                        ),
                        blockquote: ({ children }) => (
                          <blockquote className="border-primary text-muted-foreground border-l-2 pl-4 italic">
                            {children}
                          </blockquote>
                        ),
                      },
                      list: {
                        bullet: ({ children }) => (
                          <ul className="list-disc space-y-1.5 pl-5">{children}</ul>
                        ),
                        number: ({ children }) => (
                          <ol className="list-decimal space-y-1.5 pl-5">{children}</ol>
                        ),
                      },
                    }}
                  />
                </div>
              </div>
            )}

            {/* Purpose of the Project */}
            {project.purpose && (
              <Card variant="border" className="p-6 sm:p-8">
                <div className="text-primary flex items-center gap-2 text-[11px] font-bold tracking-wider uppercase">
                  <TargetIcon className="size-4" />
                  <span>Purpose &amp; Objectives</span>
                </div>
                {project.purpose.heading && (
                  <h2 className="mt-2 font-serif text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
                    {project.purpose.heading}
                  </h2>
                )}
                {project.purpose.description && (
                  <p className="text-muted-foreground mt-3 text-sm leading-relaxed sm:text-base">
                    {project.purpose.description}
                  </p>
                )}

                {objectives.length > 0 && (
                  <ul className="border-line mt-6 space-y-3 border-t pt-6">
                    {objectives.map((objective, idx) => (
                      <li
                        key={`${objective}-${idx}`}
                        className="flex items-start gap-2 text-sm leading-relaxed"
                      >
                        <CheckCircle2Icon className="text-primary mt-1 size-4 shrink-0" />
                        <span>{objective}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            )}

            {/* Project Gallery */}
            {gallery.length > 0 && (
              <div>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <Eyebrow label="From the Field" className="text-primary" />
                    <h2 className="mt-2 font-serif text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
                      Project Gallery
                    </h2>
                  </div>
                  <span className="text-muted-foreground text-xs font-semibold">
                    {gallery.length} {gallery.length === 1 ? "photo" : "photos"}
                  </span>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {gallery.map((photo) => {
                    if (!photo.asset) return null;
                    const src = urlFor(photo)
                      .width(900)
                      .height(675)
                      .fit("crop")
                      .auto("format")
                      .url();

                    return (
                      <figure
                        key={photo._key}
                        className="bg-card border-line group overflow-hidden rounded-xl border"
                      >
                        <div className="bg-muted aspect-4/3 overflow-hidden">
                          <img
                            src={src}
                            alt={photo.alt || project.title || "Project photo"}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        {photo.caption && (
                          <figcaption className="text-muted-foreground p-3.5 text-xs leading-relaxed">
                            {photo.caption}
                          </figcaption>
                        )}
                      </figure>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Aside: Progress & Support */}
          <aside className="space-y-6 lg:sticky lg:top-32">
            {/* Progress Card */}
            <Card variant="shadow" className="p-6 gap-0">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground text-[11px] font-bold tracking-wider uppercase">
                  Project Progress
                </span>
                <span className="text-primary font-mono text-xl font-extrabold">{percentage}%</span>
              </div>

              {/* Progress Bar */}
              <div className="bg-muted mt-3 h-2.5 w-full overflow-hidden rounded-full">
                <div
                  className="bg-primary h-full rounded-full transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-2">
                {goalAmount != null ? (
                  <div>
                    <p className="text-2xl font-extrabold tracking-[-0.03em]">{raisedLabel}</p>
                    <p className="text-muted-foreground text-xs">
                      raised of <strong>{formatNaira(goalAmount)}</strong> goal
                    </p>
                  </div>
                ) : (
                  <p className="font-mono text-2xl font-extrabold tracking-[-0.03em]">
                    {percentage}%
                    <span className="text-muted-foreground ml-1.5 text-xs font-normal">
                      complete
                    </span>
                  </p>
                )}

                <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold">
                  <UsersIcon size={14} className="text-primary" />
                  <span>
                    {supportersCount}+ {supportersCount === 1 ? "partner" : "partners"}
                  </span>
                </div>
              </div>

              {/* Milestones */}
              {milestones.length > 0 && (
                <div className="border-line mt-6 border-t pt-5">
                  <h3 className="text-[11px] font-bold tracking-wider uppercase">Key Milestones</h3>
                  <ul className="mt-3.5 space-y-3">
                    {milestones.map((milestone) => (
                      <li
                        key={milestone._key}
                        className="flex items-start gap-2.5 text-xs leading-relaxed"
                      >
                        {milestone.completed ? (
                          <CheckCircle2Icon size={15} className="text-green mt-0.5 shrink-0" />
                        ) : (
                          <CircleDashedIcon
                            size={15}
                            className="text-muted-foreground mt-0.5 shrink-0"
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
            </Card>

            {/* Support Card */}
            {!isComplete && (
              <Card variant="shadow" className="p-6 gap-0">
                <div className="text-accent flex items-center gap-2 text-[11px] font-bold tracking-wider uppercase">
                  <HeartHandshakeIcon className="size-4" />
                  <span>Support This Initiative</span>
                </div>

                <h3 className="mt-2 font-serif text-xl font-extrabold tracking-[-0.03em]">
                  Partner with us on {project.code ?? "this project"}
                </h3>

                <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                  Give toward this project or volunteer your time with our team in {locationName}.
                </p>

                <div className="mt-5 flex gap-2.5">
                  <Button
                    variant="red"
                    size="lg"
                    nativeButton={false}
                    render={<Link href={partnerHref} />}
                    className="flex-1"
                  >
                    <span>Support This Project</span>
                    <ArrowUpRightIcon />
                  </Button>

                  <Button
                    variant="outline"
                    size="lg"
                    nativeButton={false}
                    render={<Link href="/services" />}
                  >
                    <span>Plan Your Visit</span>
                  </Button>
                </div>
              </Card>
            )}
          </aside>
        </div>
      </Container>
    </section>
  );
};
