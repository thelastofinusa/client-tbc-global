"use client";

import { cn } from "cn";
import { useEffect, useState } from "react";

export type ComputedEventStatus =
  | "scheduled"
  | "happening-now"
  | "concluded"
  | "postponed";

type EventStatusBadgeProps = {
  manualStatus?: ComputedEventStatus;
  startsAt?: string;
  endsAt?: string;
  className?: string;
};

function computeStatus({
  manualStatus,
  startsAt,
  endsAt,
  now,
}: {
  manualStatus?: ComputedEventStatus;
  startsAt?: string;
  endsAt?: string;
  now: Date;
}): ComputedEventStatus {
  if (manualStatus === "postponed") return "postponed";

  const start = startsAt ? new Date(startsAt) : null;
  const end = endsAt ? new Date(endsAt) : null;

  if (start && !Number.isNaN(start.getTime())) {
    if (now < start) return "scheduled";
    if (end && !Number.isNaN(end.getTime())) {
      return now <= end ? "happening-now" : "concluded";
    }
    return "happening-now";
  }

  return manualStatus ?? "scheduled";
}

const STATUS_STYLES: Record<
  ComputedEventStatus,
  { label: string; className: string }
> = {
  scheduled: {
    label: "Upcoming",
    className: "border-primary/25 bg-primary/10 text-primary",
  },
  "happening-now": {
    label: "Happening Now",
    className: "border-emerald-600/30 bg-emerald-600/10 text-emerald-700",
  },
  concluded: {
    label: "Concluded",
    className: "border-line bg-muted text-muted-foreground",
  },
  postponed: {
    label: "Postponed",
    className: "border-amber-600/30 bg-amber-600/10 text-amber-700",
  },
};

export function EventStatusBadge({
  manualStatus,
  startsAt,
  endsAt,
  className,
}: EventStatusBadgeProps) {
  const [status, setStatus] = useState<ComputedEventStatus>(
    manualStatus ?? "scheduled",
  );

  useEffect(() => {
    const update = () => {
      setStatus(
        computeStatus({ manualStatus, startsAt, endsAt, now: new Date() }),
      );
    };

    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, [manualStatus, startsAt, endsAt]);

  const { label, className: toneClass } = STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-xs border px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.14em] uppercase",
        toneClass,
        className,
      )}
    >
      {label}
    </span>
  );
}
