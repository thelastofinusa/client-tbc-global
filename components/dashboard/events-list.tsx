"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Frame, FrameFooter, FramePanel } from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/shadcn/dialog";
import { deleteEvent } from "~/lib/dashboard/actions";
import type { Event } from "~/lib/dashboard/types";
import { formatDateTime } from "./format-date-time";

interface EventsListProps {
  events: Event[];
}

export function EventsList({ events }: EventsListProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

function EventCard({ event }: { event: Event }) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const statusColor = (ev: Event) => {
    if (ev.isCancelled || !ev.registrationEnabled) {
      return "text-muted-foreground bg-muted/40 border-border";
    }
    if (ev.capacityReached) {
      return "text-amber-700 bg-amber-500/10 border-amber-500/30";
    }
    return "text-emerald-700 bg-emerald-500/10 border-emerald-500/30";
  };

  const statusLabel = (ev: Event) => {
    if (ev.isCancelled) return "Cancelled";
    if (!ev.registrationEnabled) return "Closed";
    if (ev.capacityReached) return "Full";
    return "Open";
  };

  const handleDelete = async () => {
    setError(null);
    setDeleting(true);
    try {
      await deleteEvent(event.id);
      setDeleteOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event.");
    } finally {
      setDeleting(false);
    }
  };

  const editHref = `/dashboard/events/${event.slug}/update` as Route;

  return (
    <Frame stacked className="flex flex-col rounded-2xl">
      <FramePanel className="flex flex-1 flex-col justify-between gap-4 rounded-xl p-5">
        {/* Top row: Title / Venue + Status badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={editHref} className="hover:underline">
              <p className="truncate font-serif text-base font-bold tracking-[-0.02em]">
                {event.title}
              </p>
            </Link>
            <p className="text-muted-foreground truncate text-xs">
              {event.venue}
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.14em] uppercase ${statusColor(event)}`}
          >
            {statusLabel(event)}
          </span>
        </div>

        {/* Middle 3-column metrics strip */}
        <div className="border-border/70 grid grid-cols-3 gap-2 border-y py-3 text-xs">
          <div className="space-y-1">
            <span className="text-muted-foreground block font-mono text-[10px] uppercase">
              Starts
            </span>
            <span className="block truncate font-medium tabular-nums">
              {formatDateTime(event.startsAt)}
            </span>
          </div>
          <div className="space-y-1">
            <span className="text-muted-foreground block font-mono text-[10px] uppercase">
              Registered
            </span>
            <span className="block text-sm font-medium tabular-nums">
              {event.capacity !== null
                ? `${event.registeredCount}/${event.capacity}`
                : event.registeredCount}
            </span>
          </div>
          <div className="space-y-1 text-right">
            <span className="text-muted-foreground block font-mono text-[10px] uppercase">
              Ends
            </span>
            <span className="block truncate tabular-nums">
              {formatDateTime(event.endsAt)}
            </span>
          </div>
        </div>

        {/* Summary / Error */}
        {event.summary && (
          <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
            {event.summary}
          </p>
        )}

        {error && (
          <div className="border-destructive/40 bg-destructive/10 text-destructive rounded-md border p-2 text-xs">
            {error}
          </div>
        )}
      </FramePanel>

      <FrameFooter className="flex flex-row items-center gap-2 px-5 py-3">
        <Button
          nativeButton={false}
          render={<Link href={editHref} />}
          className="flex-1"
        >
          Edit event
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setDeleteOpen(true)}
        >
          Delete
        </Button>
      </FrameFooter>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Event</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &ldquo;{event.title}&rdquo;?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              isLoading={deleting}
              loadingTxt="Deleting..."
              onClick={handleDelete}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Frame>
  );
}
