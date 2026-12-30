"use client";

import { ArrowRightIcon, BellIcon } from "lucide-react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import * as React from "react";
import { Frame, FramePanel } from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { toast } from "~/components/shadcn/toast";
import { markNotificationsRead } from "~/lib/dashboard/actions";

export type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  href: string | null;
  readAt: string | null;
  createdAt: string;
};

type NotificationsListProps = {
  notifications: NotificationItem[];
};

export function NotificationsList({ notifications }: NotificationsListProps) {
  const router = useRouter();
  const [pending, setPending] = React.useState<"all" | string | null>(null);
  const unreadCount = notifications.filter((n) => !n.readAt).length;

  async function markAsRead(ids?: string[]) {
    setPending(ids?.[0] ?? "all");
    try {
      await markNotificationsRead(ids);
      router.refresh();
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not update notifications",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setPending(null);
    }
  }

  async function openNotification(notification: NotificationItem) {
    if (!notification.href) return;
    if (!notification.readAt) {
      setPending(notification.id);
      try {
        await markNotificationsRead([notification.id]);
      } catch (error) {
        toast.add({
          type: "error",
          title: "Could not update notification",
          description:
            error instanceof Error ? error.message : "Please try again.",
        });
        setPending(null);
        return;
      }
    }
    router.push(notification.href as Route);
    router.refresh();
  }

  if (notifications.length === 0) {
    return (
      <div className="mx-auto max-w-2xl py-6">
        <Frame className="rounded-2xl">
          <FramePanel className="rounded-xl p-8 text-center">
            <BellIcon className="text-muted-foreground mx-auto mb-3 size-12 shrink-0" />
            <p className="text-muted-foreground text-sm">
              No notifications yet.
            </p>
          </FramePanel>
        </Frame>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl py-6">
      {unreadCount > 0 && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="text-muted-foreground font-mono text-xs uppercase">
            {unreadCount} unread
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending !== null}
            onClick={() => markAsRead()}
          >
            {pending === "all" ? "Marking..." : "Mark all as read"}
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {notifications.map((n) => (
          <Frame
            key={n.id}
            stacked
            className={`rounded-2xl border ${
              !n.readAt ? "border-primary/50" : "border-border/70"
            }`}
          >
            <FramePanel className="flex flex-col gap-3 rounded-xl p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
                    {n.type
                      .replaceAll("_", " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                  </span>
                  {!n.readAt && (
                    <span className="text-primary font-mono text-[10px] font-bold">
                      New
                    </span>
                  )}
                </div>
                <span className="text-muted-foreground font-mono text-[10px]">
                  {new Date(n.createdAt).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <h3 className="font-serif text-lg font-bold tracking-[-0.03em]">
                {n.title}
              </h3>
              {n.body && (
                <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                  {n.body}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {n.href && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={pending !== null}
                    onClick={() => openNotification(n)}
                  >
                    {pending === n.id ? "Opening..." : "View details"}
                    <ArrowRightIcon className="size-3.5" />
                  </Button>
                )}
                {!n.readAt && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={pending !== null}
                    onClick={() => markAsRead([n.id])}
                  >
                    {pending === n.id ? "Marking..." : "Mark as read"}
                  </Button>
                )}
              </div>
            </FramePanel>
          </Frame>
        ))}
      </div>
    </div>
  );
}
