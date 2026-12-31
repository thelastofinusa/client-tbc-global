"use client";

import { track } from "@vercel/analytics";
import { cn } from "cn";
import { CheckIcon, CopyIcon, HeartHandshakeIcon } from "lucide-react";
import Link from "next/link";
import React from "react";
import {
  MdOutlineRadioButtonChecked,
  MdOutlineRadioButtonUnchecked,
} from "react-icons/md";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/shadcn/accordion";
import { Button } from "~/components/shadcn/button";
import { Checkbox } from "~/components/shadcn/checkbox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "~/components/shadcn/field";
import { Input } from "~/components/shadcn/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/shadcn/select";
import { Skeleton } from "~/components/shadcn/skeleton";
import { Textarea } from "~/components/shadcn/textarea";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";
import { TurnstileWidget } from "~/components/shared/turnstile";
import { siteConfig } from "~/config/site.config";
import { createSupporterPledge } from "~/lib/dashboard/actions";
import { getInitials } from "~/lib/utils";
import type { PartnershipTrack } from "~/sanity/queries/partnershipTrack.query";
import type { ProjectOption } from "~/sanity/queries/project.query";

const cadenceOptions = [
  "Monthly",
  "Quarterly",
  "One-time / Project",
  "Weekly / Volunteer",
] as const;

export const Partners: React.FC<{
  projectsPromise?: Promise<ProjectOption[]>;
}> = ({ projectsPromise }) => {
  const [tracks, setTracks] = React.useState<PartnershipTrack[]>([]);
  const [loadingTracks, setLoadingTracks] = React.useState(true);
  const [projects, setProjects] = React.useState<ProjectOption[]>([]);
  const [loadingProjects, setLoadingProjects] = React.useState(true);
  const [selectedTrack, setSelectedTrack] = React.useState<string>("");
  const [requestType, setRequestType] = React.useState<"partner" | "sponsor">(
    "partner",
  );
  const [projectSlug, setProjectSlug] = React.useState("");
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [frequency, setFrequency] = React.useState("Monthly");
  const [notes, setNotes] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [consent, setConsent] = React.useState(false);
  const [turnstileToken, setTurnstileToken] = React.useState<string | null>(
    null,
  );
  const [error, setError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [referenceCode, setReferenceCode] = React.useState("");

  const activeTrack = tracks.find((t) => t.id === selectedTrack) ?? tracks[0];

  React.useEffect(() => {
    let active = true;

    const loadTracks = async () => {
      try {
        const res = await fetch("/api/partnership", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { tracks?: PartnershipTrack[] };
        if (!active) return;

        const items = data.tracks ?? [];
        setTracks(items);
        if (items.length > 0) {
          setSelectedTrack((prev) =>
            prev && items.some((t) => t.id === prev) ? prev : items[0].id,
          );
        }
      } catch {
        if (active) setTracks([]);
      } finally {
        if (active) setLoadingTracks(false);
      }
    };

    void loadTracks();

    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    let active = true;

    const applyProjects = (items: ProjectOption[]) => {
      if (!active) return;
      setProjects(items);

      const params = new URLSearchParams(window.location.search);
      const slug = params.get("project");
      if (slug && items.some((p) => p.slug === slug)) {
        setRequestType("sponsor");
        setProjectSlug(slug);
      } else if (params.get("type") === "sponsor") {
        setRequestType("sponsor");
      }
    };

    const loadProjects = async () => {
      try {
        if (projectsPromise && typeof projectsPromise.then === "function") {
          const items = await projectsPromise;
          applyProjects(items ?? []);
          return;
        }

        const res = await fetch("/api/projects/options", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { projects?: ProjectOption[] };
        applyProjects(data.projects ?? []);
      } catch {
        if (active) setProjects([]);
      } finally {
        if (active) setLoadingProjects(false);
      }
    };

    void loadProjects();

    return () => {
      active = false;
    };
  }, [projectsPromise]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!consent) {
      setError("Please accept the Privacy Notice to continue.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await createSupporterPledge({
        type: requestType,
        fullName,
        email,
        phone,
        plan: frequency,
        projectId: requestType === "sponsor" ? projectSlug : undefined,
        projectTitle:
          requestType === "sponsor"
            ? projects.find((p) => p.slug === projectSlug)?.title
            : undefined,
        notes,
        company,
        consent,
        turnstileToken: turnstileToken ?? undefined,
      });
      setReferenceCode(result?.referenceCode ?? "");
      track("pledge_submitted", {
        type: requestType,
        plan: frequency,
        hasProject: Boolean(projectSlug),
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-secondary py-14 md:py-20">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-md">
            <Eyebrow lineClass="bg-primary" label="Partnership" />
            <h2 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
              Walk with us in what God is building
            </h2>
          </div>

          <p className="text-muted-foreground max-w-sm text-sm leading-[1.7] md:text-right">
            Pick how you’d like to get involved, share a few details, and our
            team will follow up personally with next steps.
          </p>
        </div>

        {/* Single unified workspace: Tracks on left, Form on right */}
        <div className="mt-10 grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start lg:gap-8">
          {/* Left column: Editorial track accordion-list + secondary links */}
          <div className="flex flex-col gap-5">
            <Frame stacked className="rounded-2xl">
              <FramePanel className="overflow-hidden rounded-[20px] p-0">
                {loadingTracks ? (
                  <div className="divide-border divide-y" aria-busy="true">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="flex items-start justify-between gap-4 px-6 py-5"
                      >
                        <div className="flex flex-1 items-baseline gap-4">
                          <Skeleton className="h-3.5 w-6 rounded-md" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-6 w-48 rounded-md" />
                            <Skeleton className="h-3.5 w-36 rounded-md" />
                          </div>
                        </div>
                        <Skeleton className="h-6 w-16 rounded-md" />
                      </div>
                    ))}
                  </div>
                ) : tracks.length === 0 ? (
                  <div className="text-muted-foreground px-6 py-8 text-sm">
                    Partnership tracks are currently being updated. You can
                    still reach out using the form.
                  </div>
                ) : (
                  <Accordion
                    value={
                      requestType === "partner" && activeTrack
                        ? [activeTrack.id]
                        : []
                    }
                    onValueChange={(values) => {
                      const nextValue = values[values.length - 1] ?? values[0];
                      if (!nextValue) return;
                      setSelectedTrack(nextValue);
                      setRequestType("partner");
                      setSubmitted(false);
                    }}
                    className="divide-border divide-y"
                  >
                    {tracks.map((track) => {
                      const isSelected =
                        activeTrack?.id === track.id &&
                        requestType === "partner";

                      return (
                        <AccordionItem
                          key={track.id}
                          value={track.id}
                          className={cn(
                            "border-b-0 transition-colors",
                            isSelected ? "bg-background" : "hover:bg-muted/50",
                          )}
                        >
                          <AccordionTrigger
                            className={cn(
                              "group focus-visible:ring-ring w-full cursor-pointer items-start justify-between gap-4 rounded-none px-6 py-5 text-left transition-colors hover:no-underline focus-visible:ring-2 focus-visible:outline-none [&>svg]:hidden",
                              isSelected &&
                                "bg-primary text-primary-foreground",
                            )}
                            hideChevrons
                          >
                            <div>
                              <h3 className="font-serif text-2xl font-extrabold tracking-[-0.03em]">
                                {track.name}
                              </h3>
                              <p
                                className={cn(
                                  "mt-0.5 text-xs font-medium",
                                  isSelected
                                    ? "text-primary-foreground/80"
                                    : "text-muted-foreground",
                                )}
                              >
                                {track.tagline}
                              </p>
                            </div>

                            <span className="mt-1 inline-flex shrink-0">
                              {isSelected ? (
                                <MdOutlineRadioButtonChecked
                                  className="size-5"
                                  aria-hidden="true"
                                />
                              ) : (
                                <MdOutlineRadioButtonUnchecked
                                  className="size-5"
                                  aria-hidden="true"
                                />
                              )}
                            </span>
                          </AccordionTrigger>

                          <AccordionContent className="border-border border-t p-0">
                            <div className="grid grid-cols-1 gap-5 px-6 py-5 md:grid-cols-12">
                              <p className="text-muted-foreground text-sm leading-relaxed md:col-span-7">
                                {track.description}
                              </p>
                              <ul className="border-border space-y-2 border-t pt-4 text-xs md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-5">
                                {track.perks.map((perk) => (
                                  <li
                                    key={perk}
                                    className="flex items-start gap-2"
                                  >
                                    <CheckIcon
                                      size={13}
                                      className="text-primary mt-0.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span className="text-foreground/90 leading-snug">
                                      {perk}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      );
                    })}
                  </Accordion>
                )}
              </FramePanel>

              <FrameFooter className="flex-row items-center justify-between gap-4 px-6 py-2.5">
                <span className="text-muted-foreground font-mono text-[10px] font-medium tracking-[0.12em] uppercase">
                  {tracks.length > 0
                    ? `${tracks.length} partnership tracks`
                    : "Tracks"}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/projects" />}
                  >
                    <span>See our projects</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/sign-in" />}
                  >
                    <span>Sign in</span>
                  </Button>
                </div>
              </FrameFooter>
            </Frame>
          </div>

          {/* Right column: Sticky form frame */}
          <Frame stacked className="rounded-2xl lg:sticky lg:top-24">
            <FramePanel className="rounded-[20px] p-6 sm:p-8">
              {submitted ? (
                <div className="flex flex-col items-start gap-4 py-8">
                  <span className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-full">
                    <HeartHandshakeIcon size={20} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-primary font-mono text-[10px] font-bold tracking-[0.16em] uppercase">
                      Request received
                    </p>
                    <FrameTitle className="mt-1 font-serif text-3xl font-extrabold tracking-[-0.03em]">
                      Thank you, {fullName.split(" ")[0] || "friend"}.
                    </FrameTitle>
                    <FrameDescription className="mt-2 max-w-md text-sm leading-relaxed">
                      Our team will reach out to{" "}
                      <strong className="text-foreground">{email}</strong> with
                      next steps.
                    </FrameDescription>
                    {referenceCode && (
                      <div className="border-border bg-background mt-4 flex items-center gap-2 rounded-lg border p-3">
                        <span className="text-muted-foreground text-[10px] font-medium tracking-[0.12em] uppercase">
                          Reference code
                        </span>
                        <span className="text-foreground font-mono text-xs font-bold">
                          {referenceCode}
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            navigator.clipboard.writeText(referenceCode);
                          }}
                        >
                          <CopyIcon size={14} aria-hidden="true" />
                          <span className="ml-1.5 text-[10px] font-medium">
                            Copy
                          </span>
                        </Button>
                      </div>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-2"
                    onClick={() => {
                      setSubmitted(false);
                      setNotes("");
                      setReferenceCode("");
                    }}
                  >
                    Submit another response
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <FieldGroup>
                    <FrameHeader className="p-0">
                      <FieldSet>
                        <FieldLegend variant="label">I want to</FieldLegend>
                        <div className="grid grid-cols-2 gap-2">
                          {(
                            [
                              [
                                "partner",
                                `Partner with ${getInitials(siteConfig.title)}`,
                              ],
                              ["sponsor", "Sponsor a project"],
                            ] as const
                          ).map(([value, label]) => {
                            const active = requestType === value;
                            return (
                              <button
                                key={value}
                                type="button"
                                onClick={() => setRequestType(value)}
                                className={cn(
                                  "cursor-pointer rounded-md border px-3 py-2.5 text-center text-xs font-medium transition-all sm:text-sm",
                                  active
                                    ? "border-primary bg-primary/10 text-primary"
                                    : "border-border bg-background text-muted-foreground hover:text-foreground",
                                )}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </FieldSet>
                    </FrameHeader>

                    {/* Context strip showing selected track */}
                    {requestType === "partner" && activeTrack && (
                      <div className="bg-muted flex items-center justify-between rounded-[20px] px-3.5 py-2.5 text-xs">
                        <span className="text-muted-foreground">
                          Selected track
                        </span>
                        <span className="text-foreground font-semibold">
                          {activeTrack.name}
                        </span>
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="partner-name">
                          Full Name
                        </FieldLabel>
                        <Input
                          id="partner-name"
                          type="text"
                          required
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Your name"
                        />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="partner-email">
                          Email Address
                        </FieldLabel>
                        <Input
                          id="partner-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                        />
                      </Field>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="partner-phone">
                          Phone / WhatsApp (Optional)
                        </FieldLabel>
                        <Input
                          id="partner-phone"
                          type="tel"
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+234 ..."
                        />
                      </Field>

                      {requestType === "sponsor" ? (
                        <Field>
                          <FieldLabel htmlFor="sponsor-project">
                            Sponsor
                          </FieldLabel>
                          {loadingProjects ? (
                            <Skeleton
                              className="h-12 w-full rounded-md"
                              aria-busy="true"
                            />
                          ) : (
                            <Select
                              value={projectSlug}
                              onValueChange={(val) => setProjectSlug(val ?? "")}
                              disabled={projects.length === 0}
                            >
                              <SelectTrigger
                                id="sponsor-project"
                                className="w-full"
                              >
                                <SelectValue
                                  placeholder={
                                    projects[0]?.title ?? "No active projects"
                                  }
                                />
                              </SelectTrigger>
                              <SelectContent>
                                {projects.map((project) => (
                                  <SelectItem
                                    key={project.slug}
                                    value={project.slug}
                                  >
                                    {project.title}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        </Field>
                      ) : (
                        <Field>
                          <FieldLabel htmlFor="partner-cadence">
                            Preferred Cadence
                          </FieldLabel>
                          <Select
                            value={frequency}
                            onValueChange={(val) => {
                              if (val) setFrequency(val);
                            }}
                          >
                            <SelectTrigger
                              id="partner-cadence"
                              className="w-full"
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {cadenceOptions.map((option) => (
                                <SelectItem key={option} value={option}>
                                  {option}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </Field>
                      )}
                    </div>

                    <Field>
                      <FieldLabel htmlFor="partner-notes">
                        Notes (Optional)
                      </FieldLabel>
                      <Textarea
                        id="partner-notes"
                        rows={3}
                        maxLength={1000}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="min-h-28"
                        placeholder="Anything you'd like us to know, or questions you have..."
                      />
                    </Field>

                    {/* Honeypot: hidden from people, filled in by bots. */}
                    <div aria-hidden="true" className="absolute left-[-9999px]">
                      <FieldLabel htmlFor="partner-company">Company</FieldLabel>
                      <Input
                        id="partner-company"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                      />
                    </div>

                    <div className="flex items-start gap-2.5 pt-1">
                      <Checkbox
                        id="partner-consent"
                        checked={consent}
                        onCheckedChange={(value) => setConsent(Boolean(value))}
                        disabled={submitting}
                        className="mt-0.5"
                      />
                      <label
                        htmlFor="partner-consent"
                        className="text-muted-foreground cursor-pointer text-xs leading-relaxed"
                      >
                        I accept the{" "}
                        <Link
                          href="/privacy"
                          className="text-foreground hover:text-primary font-medium underline underline-offset-4 transition-colors"
                          target="_blank"
                        >
                          Privacy Notice
                        </Link>{" "}
                        and consent to its terms.
                      </label>
                    </div>

                    <TurnstileWidget
                      onVerify={setTurnstileToken}
                      onExpire={() => setTurnstileToken(null)}
                    />

                    {error && <FieldError>{error}</FieldError>}

                    <Button
                      type="submit"
                      size="lg"
                      isLoading={submitting}
                      loadingTxt="Submitting.."
                      className="w-full"
                    >
                      <span>
                        {requestType === "sponsor"
                          ? "Submit Sponsorship Request"
                          : "Submit Partnership Request"}
                      </span>
                    </Button>
                  </FieldGroup>
                </form>
              )}
            </FramePanel>

            <FrameFooter className="flex-row items-center justify-between px-6 py-3 text-[9px] font-medium tracking-[0.12em] uppercase sm:px-8">
              <span>
                {requestType === "sponsor"
                  ? "Project Sponsorship"
                  : "Partnership Desk"}
              </span>
              <span>Personal follow-up</span>
            </FrameFooter>
          </Frame>
        </div>
      </Container>
    </section>
  );
};
