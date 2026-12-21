/** biome-ignore-all lint/a11y/useSemanticElements: <explanation> */

"use client";

import { cn } from "cn";
import { ArrowUpRightIcon, CheckIcon, HeartHandshakeIcon } from "lucide-react";
import Link from "next/link";
import React from "react";
import { Button } from "~/components/shadcn/button";
import { Card } from "~/components/shadcn/card";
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
import { Textarea } from "~/components/shadcn/textarea";
import { Container } from "~/components/shared/container";
import { Eyebrow } from "~/components/shared/eyebrow";

interface PartnershipTrack {
  id: string;
  name: string;
  tagline: string;
  description: string;
  perks: string[];
}

const tracks: PartnershipTrack[] = [
  {
    id: "monthly-partner",
    name: "Monthly Partner",
    tagline: "Steady, ongoing commitment",
    description:
      "Provide dependable monthly backing for weekly gatherings, ministry operations, and ongoing care in Kudenda.",
    perks: [
      "Consistent support for weekly services",
      "Quarterly partnership & impact updates",
      "Prayer covering for our leadership & team",
    ],
  },
  {
    id: "project-partner",
    name: "Project & Outreach Partner",
    tagline: "Targeted community impact",
    description:
      "Direct your support toward specific outreach drives, relief packages, or facility and media readiness projects.",
    perks: [
      "Focused backing for active initiatives",
      "Milestone progress reports from the field",
      "Option to join outreach days in person",
    ],
  },
  {
    id: "volunteer-partner",
    name: "Volunteer & Team Partner",
    tagline: "Time, skills & presence",
    description:
      "Serve alongside our team at our weekly gatherings, outreach days and community initiatives.",
    perks: [
      "Hands-on involvement in local ministry",
      "Onboarding with team leads",
      "Flexible scheduling across our weekly gatherings",
    ],
  },
];

const cadenceOptions = [
  "Monthly",
  "Quarterly",
  "One-time / Project",
  "Weekly / Volunteer",
] as const;

export const Partners: React.FC<{ projects: { slug: string; title: string }[] }> = ({
  projects,
}) => {
  const [selectedTrack, setSelectedTrack] = React.useState<string>("monthly-partner");
  const [requestType, setRequestType] = React.useState<"partner" | "sponsor">("partner");
  const [projectSlug, setProjectSlug] = React.useState("");
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [frequency, setFrequency] = React.useState("Monthly");
  const [notes, setNotes] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);
  const [pending, startTransition] = React.useTransition();

  // Project pages link here with ?project=<slug> to sponsor that project.
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("project");
    if (slug && projects.some((p) => p.slug === slug)) {
      setRequestType("sponsor");
      setProjectSlug(slug);
    } else if (params.get("type") === "sponsor") {
      setRequestType("sponsor");
    }
  }, [projects]);

  const activeTrack = tracks.find((t) => t.id === selectedTrack) ?? tracks[0];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    // startTransition(async () => {
    //   try {
    //     const result = await submitRequest(
    //       requestType === "sponsor"
    //         ? {
    //             type: "sponsor",
    //             name: fullName,
    //             email,
    //             phone,
    //             note: notes,
    //             company,
    //             projectSlug: projectSlug || undefined,
    //           }
    //         : {
    //             type: "partner",
    //             name: fullName,
    //             email,
    //             phone,
    //             note: notes,
    //             company,
    //             track: selectedTrack as keyof typeof trackNames,
    //             cadence: frequency,
    //           },
    //     );
    //
    //     if (result.ok) setSubmitted(true);
    //     else setError(result.message);
    //   } catch {
    //     setError("Something went wrong. Please try again.");
    //   }
    // });
  };

  return (
    <section className="bg-secondary py-14 md:py-20">
      <Container>
        <div className="border-line flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-md">
            <Eyebrow lineClass="bg-primary" label="Partnership" />
            <h2 className="mt-4 font-serif text-4xl font-extrabold tracking-[-0.06em] sm:text-5xl md:text-6xl md:leading-[1.02]">
              Walk with us in what God is building
            </h2>
          </div>

          <p className="text-muted-foreground max-w-sm text-sm leading-[1.7] md:text-right">
            Pick how you’d like to get involved, share a few details, and our team will follow up
            personally with next steps.
          </p>
        </div>

        {/* Single unified workspace: Tracks on left, Form on right */}
        <div className="mt-10 grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start lg:gap-14">
          {/* Left column: Editorial track accordion-list */}
          <div className="flex flex-col gap-8">
            <Card variant="shadow" className="bg-background gap-0 overflow-hidden p-0">
              <div
                role="radiogroup"
                aria-label="Partnership tracks"
                className="divide-line divide-y"
              >
                {tracks.map((track, index) => {
                  const isSelected = selectedTrack === track.id && requestType === "partner";

                  return (
                    <div
                      key={track.id}
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={0}
                      onClick={() => {
                        setSelectedTrack(track.id);
                        setRequestType("partner");
                        setSubmitted(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedTrack(track.id);
                          setRequestType("partner");
                          setSubmitted(false);
                        }
                      }}
                      className={cn(
                        "group cursor-pointer transition-colors focus-visible:ring-2 focus-visible:ring-foreground focus-visible:outline-none",
                        isSelected ? "bg-background" : "hover:bg-secondary/60",
                      )}
                    >
                      <div
                        className={cn(
                          "flex items-start justify-between gap-4 px-6 py-5 transition-colors",
                          isSelected && "bg-foreground text-background",
                        )}
                      >
                        <div className="flex items-baseline gap-4">
                          <span
                            className={cn(
                              "font-mono text-xs font-bold tracking-[0.14em]",
                              isSelected ? "text-background/70" : "text-muted-foreground",
                            )}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <div>
                            <h3 className="font-serif text-2xl font-extrabold tracking-[-0.03em]">
                              {track.name}
                            </h3>
                            <p
                              className={cn(
                                "mt-0.5 text-xs font-medium",
                                isSelected ? "text-background/75" : "text-muted-foreground",
                              )}
                            >
                              {track.tagline}
                            </p>
                          </div>
                        </div>

                        <span
                          className={cn(
                            "border-line mt-1 inline-flex shrink-0 items-center gap-1.5 border px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] uppercase transition-colors",
                            isSelected
                              ? "border-background bg-background text-foreground"
                              : "bg-secondary text-muted-foreground group-hover:text-foreground",
                          )}
                        >
                          {isSelected && <CheckIcon size={12} aria-hidden="true" />}
                          <span>{isSelected ? "Selected" : "Select"}</span>
                        </span>
                      </div>

                      {isSelected && (
                        <div className="border-line grid grid-cols-1 gap-5 border-t bg-secondary/35 px-6 py-5 md:grid-cols-12">
                          <p className="text-muted-foreground text-sm leading-relaxed md:col-span-7">
                            {track.description}
                          </p>
                          <ul className="border-line space-y-2 border-t pt-4 text-xs md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-5">
                            {track.perks.map((perk) => (
                              <li key={perk} className="flex items-start gap-2">
                                <CheckIcon
                                  size={13}
                                  className="mt-0.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="text-foreground/90 leading-snug">{perk}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Quiet secondary links */}
            <Card
              variant="shadow"
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-semibold">Want to see active needs first?</p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  Browse current projects or sign in to the member portal.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<Link href="/projects" />}
                >
                  <span>Projects</span>
                  <ArrowUpRightIcon size={13} aria-hidden="true" />
                </Button>
                <Button
                  variant="link"
                  size="sm"
                  nativeButton={false}
                  render={<Link href="/sign-in" />}
                >
                  <span>Sign in</span>
                </Button>
              </div>
            </Card>
          </div>

          {/* Right column: Sticky form */}
          <Card variant="shadow" className="p-6 sm:p-8 lg:sticky lg:top-24">
            {submitted ? (
              <div className="flex flex-col items-start gap-4 py-8" role="status">
                <span className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-full">
                  <HeartHandshakeIcon size={20} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                    Request received
                  </p>
                  <h3 className="mt-1 font-serif text-3xl font-extrabold tracking-[-0.03em]">
                    Thank you, {fullName.split(" ")[0] || "friend"}.
                  </h3>
                  <p className="text-muted-foreground mt-2 max-w-md text-sm leading-relaxed">
                    Our team will reach out to <strong className="text-foreground">{email}</strong>{" "}
                    with next steps.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="brand-outline"
                  className="mt-2"
                  onClick={() => {
                    setSubmitted(false);
                    setNotes("");
                  }}
                >
                  Submit another response
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <FieldGroup>
                  {/* Request type pills */}
                  <FieldSet>
                    <FieldLegend variant="label">I want to</FieldLegend>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          ["partner", "Partner with us"],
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
                              "cursor-pointer rounded-lg border px-3 py-2.5 text-center text-xs font-semibold transition-all sm:text-sm",
                              active
                                ? "border-primary bg-primary/8 text-primary"
                                : "border-line bg-background text-muted-foreground hover:text-foreground",
                            )}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </FieldSet>

                  {/* Context badge showing selected track */}
                  {requestType === "partner" && (
                    <div className="bg-muted flex items-center justify-between rounded-lg px-3.5 py-2.5 text-xs">
                      <span className="text-muted-foreground">Selected track</span>
                      <span className="text-foreground font-semibold">{activeTrack.name}</span>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="partner-name">Full Name</FieldLabel>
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
                      <FieldLabel htmlFor="partner-email">Email Address</FieldLabel>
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
                      <FieldLabel htmlFor="partner-phone">Phone / WhatsApp (Optional)</FieldLabel>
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
                        <FieldLabel htmlFor="sponsor-project">Sponsor</FieldLabel>
                        <Select
                          value={projectSlug || "__general__"}
                          onValueChange={(val) =>
                            setProjectSlug(!val || val === "__general__" ? "" : val)
                          }
                        >
                          <SelectTrigger id="sponsor-project" className="w-full">
                            <SelectValue placeholder="A student (general)" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="__general__">
                              A student (general sponsorship)
                            </SelectItem>
                            {projects.map((project) => (
                              <SelectItem key={project.slug} value={project.slug}>
                                {project.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                    ) : (
                      <Field>
                        <FieldLabel htmlFor="partner-cadence">Preferred Cadence</FieldLabel>
                        <Select
                          value={frequency}
                          onValueChange={(val) => {
                            if (val) setFrequency(val);
                          }}
                        >
                          <SelectTrigger id="partner-cadence" className="w-full">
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
                    <FieldLabel htmlFor="partner-notes">Notes (Optional)</FieldLabel>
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

                  {error && <FieldError>{error}</FieldError>}

                  <Button
                    type="submit"
                    variant="red"
                    size="lg"
                    disabled={pending}
                    className="w-full"
                  >
                    <span>
                      {pending
                        ? "Sending..."
                        : requestType === "sponsor"
                          ? "Submit Sponsorship Request"
                          : "Submit Partnership Request"}
                    </span>
                  </Button>
                </FieldGroup>
              </form>
            )}
          </Card>
        </div>
      </Container>
    </section>
  );
};
