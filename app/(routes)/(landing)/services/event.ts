import { type EventItem, mockEvents } from "~/lib/mock";

const TIME_ZONE = "Africa/Lagos";

const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, ...options }).format(date);

const toDayKey = (date: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(date); // YYYY-MM-DD

export function getEventDate({ startsAt, endsAt }: Pick<EventItem, "startsAt" | "endsAt">) {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  const month = format(start, { month: "short" });
  const endMonth = format(end, { month: "short" });
  const startDay = format(start, { day: "numeric" });
  const endDay = format(end, { day: "numeric" });
  const year = format(end, { year: "numeric" });

  if (toDayKey(start) === toDayKey(end)) {
    return {
      month: month.toUpperCase(),
      day: startDay,
      label: `${format(start, { weekday: "short" })}, ${month} ${startDay}, ${year}`,
    };
  }

  const sameMonth = month === endMonth;
  return {
    month: month.toUpperCase(),
    day: sameMonth ? `${startDay}–${endDay}` : startDay,
    label: `${month} ${startDay} – ${sameMonth ? "" : `${endMonth} `}${endDay}, ${year}`,
  };
}

export function getEventTime({ startsAt, endsAt }: Pick<EventItem, "startsAt" | "endsAt">) {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  const time: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit", hour12: true };
  if (toDayKey(start) !== toDayKey(end)) return `Starts ${format(start, time)}`;
  return `${format(start, time)} – ${format(end, time)}`;
}

export type RegistrationState = "open" | "full" | "closed" | "none";

export function getRegistrationState(event: EventItem, now = new Date()): RegistrationState {
  if (!event.registrationEnabled) return "none";
  if (event.registrationClosesAt && new Date(event.registrationClosesAt) < now) return "closed";
  if (event.capacity !== undefined && event.spotsLeft !== undefined && event.spotsLeft <= 0) {
    return "full";
  }
  return "open";
}

export function getUpcomingEvents(now = new Date()) {
  return mockEvents
    .filter((event) => new Date(event.endsAt) >= now)
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
}

export function getEventBySlug(slug: string) {
  return mockEvents.find((event) => event.slug === slug);
}
