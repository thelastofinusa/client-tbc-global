import "server-only";

import { siteConfig } from "~/config/site.config";
import { getEvents, getServices } from "~/lib/dashboard/data";
import { queryAllExpressions } from "~/sanity/queries/expressions.query";
import { queryPartnershipTracks } from "~/sanity/queries/partnershipTrack.query";
import { queryAllProjects } from "~/sanity/queries/project.query";
import { querySiteSettings } from "~/sanity/queries/siteSettings.query";
import { queryAllSocials } from "~/sanity/queries/socials.query";

const TIME_ZONE = "Africa/Lagos";

const WEEKDAY_LABELS: Record<string, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

function clip(value: string | null | undefined, max = 420): string {
  const clean = (value ?? "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

function formatTime12h(time?: string | null): string | null {
  if (!time) return null;
  const [hourStr, minuteStr] = time.split(":");
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return time;
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
}

function formatDateTime(value: string | Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatDateOnly(value: string | Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function formatDateRange(
  timeline?: { startDate?: string | null; endDate?: string | null } | null,
): string | null {
  const start = timeline?.startDate ? formatDateOnly(timeline.startDate) : null;
  const end = timeline?.endDate ? formatDateOnly(timeline.endDate) : null;
  if (start && end) return `${start} – ${end}`;
  if (start) return `since ${start}`;
  if (end) return `target ${end}`;
  return null;
}

function formatNaira(amount?: number | null): string | null {
  if (amount == null || Number.isNaN(amount)) return null;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

function extractPortableText(value: unknown): string {
  const blocks: string[] = [];

  function collect(node: unknown, parts: string[]) {
    if (Array.isArray(node)) {
      for (const item of node) collect(item, parts);
      return;
    }
    if (!node || typeof node !== "object") return;
    const record = node as Record<string, unknown>;
    if (typeof record.text === "string") parts.push(record.text);
    if (Array.isArray(record.children)) {
      for (const child of record.children) collect(child, parts);
    }
  }

  if (Array.isArray(value)) {
    for (const block of value) {
      const parts: string[] = [];
      collect(block, parts);
      const text = parts.join("").trim();
      if (text) blocks.push(text);
    }
  }

  return blocks.join("\n");
}

async function safe<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    console.error("AI agent live context source failed:", error);
    return fallback;
  }
}

export interface AiAgentLiveContext {
  text: string;
  generatedAt: Date;
}

export async function loadAiAgentLiveContext(): Promise<AiAgentLiveContext> {
  const now = new Date();
  const [settings, services, events, projects, expressions, tracks, socials] =
    await Promise.all([
      safe(querySiteSettings(), null),
      safe(getServices(), []),
      safe(getEvents(), []),
      safe(queryAllProjects(), []),
      safe(queryAllExpressions(), []),
      safe(queryPartnershipTracks(), []),
      safe(queryAllSocials({ onlyActive: true }), []),
    ]);

  const sections: string[] = [];

  sections.push(
    `Today is ${formatDateTime(now)} West Africa Time (WAT). All dates and times below are in WAT unless noted.`,
  );

  const siteTitle = settings?.title?.trim() || siteConfig.title;
  const siteSlogan = settings?.slogan?.trim() || siteConfig.slogan;
  const siteDescription =
    settings?.description?.trim() || siteConfig.description;
  const mapUrl = settings?.mapDirectionUrl?.trim() || siteConfig.map.direction;
  sections.push(
    [
      "## Website identity",
      `- Name: ${siteTitle}`,
      `- Slogan / brand: ${siteSlogan}`,
      `- Description: ${siteDescription}`,
      `- Location: Kudenda, Kaduna, Nigeria`,
      `- Map directions: ${mapUrl}`,
    ].join("\n"),
  );

  const activeServices = services.filter(
    (service) => service.isActive !== false,
  );
  if (activeServices.length > 0) {
    const lines = activeServices.map((service) => {
      const weekday = service.weekday
        ? (WEEKDAY_LABELS[service.weekday.toLowerCase()] ?? service.weekday)
        : null;
      const start = formatTime12h(service.startTime);
      const end = formatTime12h(service.endTime);
      const timeLabel = start
        ? end
          ? `${start} – ${end}`
          : start
        : "Time TBA";
      const location = service.location?.name || "Kudenda, Kaduna";
      const mapLink =
        service.location?.mapProvider &&
        service.location.mapProvider !== "none" &&
        service.location.mapUrl
          ? ` (map: ${service.location.mapUrl})`
          : "";
      const description = clip(service.description, 240);
      return [
        `- ${service.title}${service.featured ? " (featured main gathering)" : ""}: every ${weekday ?? "week"}, ${timeLabel}, at ${location}${mapLink}.`,
        description ? `  ${description}` : null,
        `  Page: /services`,
      ]
        .filter(Boolean)
        .join("\n");
    });
    sections.push(`## Weekly services\n${lines.join("\n")}`);
  } else {
    sections.push(
      "## Weekly services\nNo active weekly services are currently listed on the website. Direct users to /services and the ministry's social channels to confirm.",
    );
  }

  const upcomingEvents = events
    .filter(
      (event) =>
        !event.isCancelled && new Date(event.endsAt).getTime() >= now.getTime(),
    )
    .sort(
      (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
    )
    .slice(0, 10);

  if (upcomingEvents.length > 0) {
    const lines = upcomingEvents.map((event) => {
      const starts = formatDateTime(event.startsAt);
      const ends = formatDateTime(event.endsAt);
      const location = event.venue || event.location?.name || "Kudenda, Kaduna";
      const mapLink =
        event.location?.mapProvider &&
        event.location.mapProvider !== "none" &&
        event.location.mapUrl
          ? ` (map: ${event.location.mapUrl})`
          : "";
      const summary = clip(event.summary, 320);
      const about = clip((event.about ?? []).join(" "), 560);

      let registration = "No registration required (free entry).";
      if (event.registrationEnabled) {
        const registeredCount = event.registeredCount ?? 0;
        const closes = event.registrationClosesAt
          ? new Date(event.registrationClosesAt)
          : null;
        const spotsLeft =
          event.capacity != null
            ? Math.max(0, event.capacity - registeredCount)
            : null;
        if (closes && closes.getTime() < now.getTime()) {
          registration = `Registration is closed (closed ${formatDateTime(closes)}).`;
        } else if (event.capacityReached || spotsLeft === 0) {
          registration = "Registration is full.";
        } else {
          const capacityText =
            event.capacity != null
              ? `${registeredCount}/${event.capacity} registered, ${spotsLeft} spot${spotsLeft === 1 ? "" : "s"} left`
              : `${registeredCount} registered, unlimited capacity`;
          const closesText = closes
            ? `; registration closes ${formatDateTime(closes)}`
            : "";
          registration = `Registration open (${capacityText}${closesText}). Register at /services/${event.slug}/register.`;
        }
      }
      const detailsLink = `/services/${event.slug}`;
      return [
        `- ${event.title}: ${starts} – ${ends} at ${location}${mapLink}.`,
        summary ? `  Summary: ${summary}` : null,
        about ? `  About: ${about}` : null,
        `  ${registration} Details: ${detailsLink}`,
      ]
        .filter(Boolean)
        .join("\n");
    });
    sections.push(`## Upcoming events\n${lines.join("\n")}`);
  } else {
    sections.push(
      "## Upcoming events\nNo upcoming events are currently listed on the website. Direct users to /services to check for updates.",
    );
  }

  if (projects.length > 0) {
    const lines = projects.slice(0, 8).map((project) => {
      const category = project.category ? `${project.category} · ` : "";
      const status = project.status ? project.status : "active";
      const location = project.location?.name || "Kudenda, Kaduna";
      const timeline = formatDateRange(project.timeline);
      const summary = clip(project.summary, 320);
      const purpose = project.purpose
        ? [
            project.purpose.heading
              ? `Purpose: ${clip(project.purpose.heading, 180)}`
              : null,
            project.purpose.description
              ? clip(project.purpose.description, 360)
              : null,
            project.purpose.objectives?.length
              ? `Objectives: ${clip(project.purpose.objectives.join("; "), 520)}`
              : null,
          ]
            .filter(Boolean)
            .join(" — ")
        : "";
      const about = clip(extractPortableText(project.about), 800);
      const progress = project.progress;
      const progressParts: string[] = [];
      if (progress?.percentage != null && progress.percentage > 0) {
        progressParts.push(`${progress.percentage}% complete`);
      }
      const raised =
        progress?.raisedAmount && progress.raisedAmount > 0
          ? formatNaira(progress.raisedAmount)
          : null;
      const goal =
        progress?.goalAmount && progress.goalAmount > 0
          ? formatNaira(progress.goalAmount)
          : null;
      if (raised) {
        progressParts.push(
          goal ? `${raised} raised of ${goal} goal` : `${raised} raised`,
        );
      } else if (goal) {
        progressParts.push(`${goal} goal`);
      }
      const supportersCount = progress?.supportersCount ?? 0;
      if (supportersCount > 0) {
        progressParts.push(
          `${supportersCount} ${supportersCount === 1 ? "supporter" : "supporters"}`,
        );
      }
      const milestones = progress?.milestones?.length
        ? progress.milestones
            .map(
              (milestone) =>
                `${milestone.completed ? "done" : "pending"}: ${milestone.label}`,
            )
            .join("; ")
        : "";
      const slug = project.slug;
      const linkParts = slug
        ? [
            `Page: /projects/${slug}`,
            `Sponsor/partner link: /partner?project=${encodeURIComponent(slug)}`,
          ]
        : ["Page: /projects"];

      return [
        `- ${project.title}${project.code ? ` (${project.code})` : ""} — ${category}${status}${timeline ? `, ${timeline}` : ""}, ${location}.`,
        summary ? `  Summary: ${summary}` : null,
        purpose ? `  ${purpose}` : null,
        about ? `  About: ${about}` : null,
        progressParts.length
          ? `  Progress: ${progressParts.join("; ")}.`
          : null,
        milestones ? `  Milestones: ${milestones}.` : null,
        `  ${linkParts.join(" | ")}`,
      ]
        .filter(Boolean)
        .join("\n");
    });
    sections.push(`## Projects\n${lines.join("\n")}`);
  } else {
    sections.push(
      "## Projects\nNo projects are currently listed. Direct users to /projects and /partner to learn more or get involved.",
    );
  }

  if (expressions.length > 0) {
    const lines = expressions.map((expression) => {
      const parts = [`- ${expression.title}`];
      if (expression.schedule) parts.push(`(${expression.schedule})`);
      if (expression.tagline) parts.push(`— ${clip(expression.tagline, 220)}`);
      const description = clip(expression.description, 300);
      if (description) parts.push(`. ${description}`);
      return `${parts.join(" ")}\n  Page: /services#expressions`;
    });
    sections.push(`## Ministry expressions\n${lines.join("\n")}`);
  }

  if (tracks.length > 0) {
    const lines = tracks.map((track) => {
      const perks = track.perks?.length
        ? `\n  Perks: ${track.perks.map((perk) => clip(perk, 120)).join("; ")}`
        : "";
      return `- ${track.name}${track.tagline ? ` — ${clip(track.tagline, 140)}` : ""}\n  ${clip(track.description, 300)}${perks}\n  Start here: /partner`;
    });
    sections.push(`## Partnership tracks\n${lines.join("\n")}`);
  }

  if (socials.length > 0) {
    sections.push(
      `## Official social channels\n${socials
        .map((social) => `- ${social.platform}: ${social.url}`)
        .join("\n")}`,
    );
  }

  sections.push(
    [
      "## Quick links",
      "- Home: /",
      "- About: /about",
      "- Services & Events: /services",
      "- Projects: /projects",
      "- Partner / Sponsor / Volunteer: /partner",
      "- Join the family (create account): /sign-up",
      "- Member login: /sign-in",
      "- Install the app: /install",
      "- Privacy notice: /privacy",
    ].join("\n"),
  );

  return { text: sections.join("\n\n"), generatedAt: now };
}
