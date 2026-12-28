import type { EventQueryResult } from "~/sanity/queries/event.query";

const TIME_ZONE = "Africa/Lagos";

const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, ...options }).format(
    date,
  );

const toDayKey = (date: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(date); // YYYY-MM-DD

type EventRangeInput = Pick<EventQueryResult, "startsAt" | "endsAt">;

export function getEventDate({ startsAt, endsAt }: EventRangeInput) {
  if (!startsAt) {
    return { month: "TBA", day: "—", label: "Date TBA" };
  }

  const start = new Date(startsAt);
  const end = endsAt ? new Date(endsAt) : start;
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

export function getEventTime({ startsAt, endsAt }: EventRangeInput) {
  if (!startsAt) return "Time TBA";

  const start = new Date(startsAt);
  const time: Intl.DateTimeFormatOptions = {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  };

  if (!endsAt) return format(start, time);

  const end = new Date(endsAt);
  if (toDayKey(start) !== toDayKey(end)) return `Starts ${format(start, time)}`;
  return `${format(start, time)} – ${format(end, time)}`;
}

export type RegistrationState = "open" | "full" | "closed" | "none";

export function getRegistrationState(
  event: Pick<
    EventQueryResult,
    "registrationEnabled" | "registrationClosesAt" | "capacity"
  >,
  options?: { now?: Date; spotsLeft?: number },
): RegistrationState {
  if (!event.registrationEnabled) return "none";

  if (options?.now && event.registrationClosesAt) {
    if (new Date(event.registrationClosesAt) < options.now) return "closed";
  }

  if (
    event.capacity !== undefined &&
    options?.spotsLeft !== undefined &&
    options.spotsLeft <= 0
  ) {
    return "full";
  }

  return "open";
}
