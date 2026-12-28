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
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
} from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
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

export const MainContent: React.FC<{ project: ProjectQueryResult }> = ({
  project,
}) => {
  const gallery = project.gallery ?? [];
  const objectives = project.purpose?.objectives ?? [];
  const milestones = project.progress?.milestones ?? [];
  const percentage = Math.max(
    0,
    Math.min(100, project.progress?.percentage ?? 0),
  );
  const supportersCount = project.progress?.supportersCount ?? 0;
  const raisedLabel = formatNaira(project.progress?.raisedAmount);
  const raisedAmount = project.progress?.raisedAmount ?? 0;
  const goalAmount = project.progress?.goalAmount;
  const isGoalReached =
    goalAmount != null && goalAmount > 0 && raisedAmount >= goalAmount;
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
                          <ul className="list-disc space-y-1.5 pl-5">
                            {children}
                          </ul>
                        ),
                        number: ({ children }) => (
                          <ol className="list-decimal space-y-1.5 pl-5">
                            {children}
                          </ol>
                        ),
                      },
                    }}
                  />
                </div>
              </div>
            )}

            {/* Purpose of the Project */}
            {project.purpose && (
              <Frame stacked className="rounded-2xl">
                <FramePanel className="rounded-[20px] p-6 sm:p-8">
                  <FrameHeader className="border-border flex-row items-center gap-2 border-b p-0 pb-4">
                    <TargetIcon
                      className="text-primary size-4"
                      aria-hidden="true"
                    />
                    <span className="text-primary font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                      Purpose &amp; Objectives
                    </span>
                  </FrameHeader>

                  {project.purpose.heading && (
                    <h2 className="mt-5 font-serif text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
                      {project.purpose.heading}
                    </h2>
                  )}
                  {project.purpose.description && (
                    <FrameDescription className="mt-3 text-sm leading-relaxed sm:text-base">
                      {project.purpose.description}
                    </FrameDescription>
                  )}

                  {objectives.length > 0 && (
                    <ul className="border-border mt-6 space-y-3 border-t pt-6">
                      {objectives.map((objective, idx) => (
                        <li
                          key={`${objective}-${idx}`}
                          className="flex items-start gap-2.5 text-sm leading-relaxed"
                        >
                          <CheckCircle2Icon className="text-primary mt-0.5 size-4 shrink-0" />
                          <span>{objective}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </FramePanel>

                <FrameFooter className="text-muted-foreground flex-row items-center justify-between px-6 py-3.5 text-[10px] font-medium tracking-[0.12em] uppercase sm:px-8">
                  <span>{objectives.length} Objectives</span>
                  <span>{locationName}</span>
                </FrameFooter>
              </Frame>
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
                  <span className="text-muted-foreground font-mono text-[11px] font-medium tracking-[0.08em] uppercase">
                    {gallery.length} {gallery.length === 1 ? "photo" : "photos"}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {gallery.map((photo) => {
                    if (!photo.asset) return null;
                    const src = urlFor(photo)
                      .width(900)
                      .height(675)
                      .fit("crop")
                      .auto("format")
                      .url();

                    return (
                      <figure key={photo._key} className="group">
                        <Frame stacked spacing="xs" className="rounded-2xl">
                          <FramePanel className="bg-muted aspect-4/3 overflow-hidden rounded-[20px] p-0">
                            <img
                              src={src}
                              alt={
                                photo.alt || project.title || "Project photo"
                              }
                              loading="lazy"
                              decoding="async"
                              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </FramePanel>
                          {photo.caption && (
                            <FrameFooter className="px-3.5 py-2.5">
                              <figcaption className="text-muted-foreground text-xs leading-relaxed">
                                {photo.caption}
                              </figcaption>
                            </FrameFooter>
                          )}
                        </Frame>
                      </figure>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Aside: Progress & Support */}
          <aside className="space-y-5 lg:sticky lg:top-32">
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

                {/* Progress Bar */}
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

                {/* Milestones */}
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
                    <HeartHandshakeIcon
                      className="text-primary-foreground/85 size-4"
                      aria-hidden="true"
                    />
                    <span className="text-primary-foreground/85 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                      Support This Initiative
                    </span>
                  </FrameHeader>

                  <h3 className="mt-3 font-serif text-xl leading-snug font-extrabold tracking-[-0.03em]">
                    Partner with us on {project.code ?? "this project"}
                  </h3>

                  <FrameDescription className="text-primary-foreground/85 mt-2 text-sm leading-relaxed">
                    Give toward this project or volunteer your time with our
                    team in {locationName}.
                  </FrameDescription>
                </FramePanel>

                <FrameFooter className="flex-row gap-2 p-2">
                  <Button
                    nativeButton={false}
                    render={<Link href={partnerHref} />}
                    className="flex-1"
                  >
                    <span>Support Project</span>
                    <ArrowUpRightIcon size={16} />
                  </Button>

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
          </aside>
        </div>
      </Container>
    </section>
  );
};
