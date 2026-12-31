"use client";

import { format, parseISO } from "date-fns";
import {
  BellRingIcon,
  CheckIcon,
  CircleDotIcon,
  CopyIcon,
  ExternalLinkIcon,
  PlayIcon,
  RefreshCwIcon,
  SquareIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import * as React from "react";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import { issueCheckInCode } from "~/lib/dashboard/attendance";
import {
  buildCheckInUrl,
  type CheckInData,
  CODE_ROTATE_SECONDS,
} from "~/lib/dashboard/checkin";
import type { AttendanceSnapshot } from "~/lib/dashboard/data";
import {
  sendAttendanceReminder,
  sendAttendanceReminders,
} from "~/lib/dashboard/reminders";
import type { ChurchService, Member } from "~/lib/dashboard/types";
import { cn } from "~/lib/utils";
import { Button } from "../shadcn/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../shadcn/select";
import { toast } from "../shadcn/toast";

const ROTATE_SECONDS = CODE_ROTATE_SECONDS;

export function AttendanceSession({
  services,
  snapshot,
  mode = "full",
}: {
  services: ChurchService[];
  /** Present/absent for the most recent day anyone checked in. */
  snapshot: AttendanceSnapshot;
  /** "qr-only" is the usher view: just the code and the live count. */
  mode?: "full" | "qr-only";
}) {
  const router = useRouter();
  const serviceItems = services.map((s) => ({
    value: s.id,
    label: `${s.name} · ${s.day}, ${s.time}`,
  }));

  const [serviceId, setServiceId] = React.useState(services[0]?.id ?? "");
  const [live, setLive] = React.useState(false);
  const [session, setSession] = React.useState<{
    data: CheckInData;
    url: string;
  } | null>(null);
  const [secondsLeft, setSecondsLeft] = React.useState(ROTATE_SECONDS);
  const [reminderStates, setReminderStates] = React.useState<
    Record<
      string,
      { status: "sending" | "sent" | "already" | "error"; error?: string }
    >
  >({});
  const [sendingAll, setSendingAll] = React.useState(false);

  const service = services.find((s) => s.id === serviceId);
  const latestSessionId = snapshot.lastSessionId;

  const issue = React.useCallback(async () => {
    if (!service) return;
    const result = await issueCheckInCode(service.id);
    if (!result.ok) {
      toast.add({
        title: "Couldn’t start check-in",
        description: result.message,
      });
      setLive(false);
      setSession(null);
      return;
    }
    setSession({
      data: result.data,
      url: buildCheckInUrl(window.location.origin, result.data),
    });
    setSecondsLeft(ROTATE_SECONDS);
  }, [service]);

  // Rotate the code every 30s while check-in is open.
  React.useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          void issue();
          return ROTATE_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [live, issue]);

  const start = () => {
    void issue();
    setLive(true);
  };

  const stop = React.useCallback(() => {
    setLive(false);
    setSession(null);
  }, []);

  // While check-in is open, refresh the present/absent numbers every 15s.
  React.useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => router.refresh(), 15_000);
    return () => window.clearInterval(timer);
  }, [live, router]);

  const { absent, presentCount, lastServiceDate } = snapshot;

  const reminderKey = (memberId: string) =>
    `${latestSessionId ?? "none"}:${memberId}`;

  const setReminderState = (
    memberId: string,
    state: { status: "sending" | "sent" | "already" | "error"; error?: string },
  ) =>
    setReminderStates((prev) => ({
      ...prev,
      [reminderKey(memberId)]: state,
    }));

  const remindMember = async (m: Member) => {
    if (!latestSessionId) {
      toast.add({
        type: "error",
        title: "No session to remind from",
        description: "Open a check-in session first.",
      });
      return;
    }
    setReminderState(m.id, { status: "sending" });
    try {
      const result = await sendAttendanceReminder(latestSessionId, m.id);
      if (!result.ok) {
        setReminderState(m.id, { status: "error", error: result.error });
        toast.add({
          type: "error",
          title: `Couldn’t remind ${m.firstName}`,
          description: result.error,
        });
        return;
      }
      if (result.alreadySent) {
        setReminderState(m.id, { status: "already" });
        toast.add({
          type: "info",
          title: "Already reminded",
          description: `${m.firstName} already received a reminder for this session.`,
        });
        return;
      }
      setReminderState(m.id, { status: "sent" });
      toast.add({
        type: "success",
        title: "Reminder sent",
        description: `Emailed ${m.firstName} ${m.lastName}.`,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Please try again shortly.";
      setReminderState(m.id, { status: "error", error: message });
      toast.add({
        type: "error",
        title: `Couldn’t remind ${m.firstName}`,
        description: message,
      });
    }
  };

  const remindAll = async () => {
    if (!latestSessionId || absent.length === 0 || sendingAll) return;
    setSendingAll(true);
    setReminderStates((prev) => {
      const next = { ...prev };
      for (const m of absent) {
        const key = `${latestSessionId}:${m.id}`;
        if (next[key]?.status !== "sent" && next[key]?.status !== "already") {
          next[key] = { status: "sending" };
        }
      }
      return next;
    });
    try {
      const response = await sendAttendanceReminders(
        latestSessionId,
        absent.map((m) => m.id),
      );
      const sent = response.results.filter(
        (result) => result.ok && !result.alreadySent,
      ).length;
      const already = response.results.filter(
        (result) => result.ok && result.alreadySent,
      ).length;
      const failed = response.results.filter((result) => !result.ok).length;
      setReminderStates((prev) => {
        const next = { ...prev };
        for (const result of response.results) {
          const key = `${latestSessionId}:${result.memberId}`;
          if (result.ok) {
            next[key] = {
              status: result.alreadySent ? "already" : "sent",
            };
          } else {
            next[key] = { status: "error", error: result.error };
          }
        }
        return next;
      });
      if (failed > 0) {
        toast.add({
          type: "error",
          title: "Some reminders failed",
          description: `${sent} sent, ${already} already reminded, ${failed} failed. Check each row for details.`,
        });
      } else if (sent > 0) {
        toast.add({
          type: "success",
          title: "Reminders sent",
          description: `${sent} sent${already ? ` · ${already} already reminded` : ""}.`,
        });
      } else if (already > 0) {
        toast.add({
          type: "info",
          title: "Already reminded",
          description: `${already} ${already === 1 ? "member was" : "members were"} already reminded for this session.`,
        });
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Please try again shortly.";
      setReminderStates((prev) => {
        const next = { ...prev };
        for (const m of absent) {
          const key = `${latestSessionId}:${m.id}`;
          if (next[key]?.status === "sending") {
            next[key] = { status: "error", error: message };
          }
        }
        return next;
      });
      toast.add({
        type: "error",
        title: "Couldn’t send reminders",
        description: message,
      });
    } finally {
      setSendingAll(false);
    }
  };

  const copyLink = async () => {
    if (!session) return;
    try {
      await navigator.clipboard.writeText(session.url);
      toast.add({ title: "Link copied" });
    } catch {
      toast.add({ title: "Couldn’t copy the link" });
    }
  };

  const metrics = [
    {
      label: "Present",
      value: presentCount,
      tone: "default" as const,
    },
    {
      label: "Expected",
      value: service?.expected ?? 0,
      tone: "default" as const,
    },
    {
      label: "Absent",
      value: absent.length,
      tone: absent.length > 0 ? ("warn" as const) : ("default" as const),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,400px)_1fr]">
      {/* Check-in code */}
      <Frame stacked className="h-fit rounded-2xl">
        <FramePanel className="flex flex-col gap-5 rounded-xl p-6">
          <FrameHeader className="gap-1.5 p-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                Check-in session
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase",
                  live
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-border/70 bg-muted/40 text-muted-foreground",
                )}
              >
                <CircleDotIcon
                  className={cn("size-2.5", live && "animate-pulse")}
                  aria-hidden="true"
                />
                {live ? `Live · ${secondsLeft}s` : "Closed"}
              </span>
            </div>
            <FrameTitle className="font-serif text-lg font-bold tracking-[-0.02em]">
              Service QR code
            </FrameTitle>
          </FrameHeader>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="attendance-service"
              className="text-muted-foreground font-mono text-[10px] font-semibold tracking-[0.12em] uppercase"
            >
              Service
            </label>
            <Select
              items={serviceItems}
              value={serviceId}
              onValueChange={(value) => {
                if (value) {
                  setServiceId(value);
                  stop();
                }
              }}
            >
              <SelectTrigger
                id="attendance-service"
                className="bg-background w-full"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {serviceItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="border-border/70 bg-background grid place-items-center rounded-xl border p-6">
            {live && session ? (
              <div className="flex flex-col items-center gap-3">
                <QRCodeSVG
                  value={session.url}
                  size={220}
                  level="M"
                  bgColor="transparent"
                  fgColor="currentColor"
                  className="text-foreground"
                  title="Attendance QR code"
                />
                <p className="bg-muted/60 rounded-md px-3 py-1 font-mono text-sm tracking-[0.3em]">
                  {session.data.code}
                </p>
                <p className="text-muted-foreground flex items-center gap-1.5 text-xs tabular-nums">
                  <CircleDotIcon className="text-primary size-3 animate-pulse" />
                  Rotates in {secondsLeft}s
                </p>
              </div>
            ) : (
              <div className="text-muted-foreground flex min-h-52 flex-col items-center justify-center gap-2 text-center text-sm">
                <p className="text-foreground font-serif text-base font-bold">
                  Check-in is closed
                </p>
                <p className="max-w-56 text-xs leading-relaxed">
                  Start check-in and show this code at the entrance. Members
                  scan it from their own dashboard.
                </p>
              </div>
            )}
          </div>

          {/* Payload metadata */}
          {live && session && (
            <div className="flex flex-col gap-3">
              <dl className="border-border/70 divide-border/70 bg-background divide-y overflow-hidden rounded-lg border text-xs">
                {[
                  ["Service", session.data.service],
                  ["When", `${session.data.day}, ${session.data.time}`],
                  ["Code", session.data.code],
                  [
                    "Valid until",
                    format(new Date(session.data.expiresAt), "h:mm:ss a"),
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-4 px-3 py-2"
                  >
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="font-medium tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={copyLink}
                >
                  <CopyIcon />
                  Copy link
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  nativeButton={false}
                  render={
                    <a href={session.url} target="_blank" rel="noreferrer" />
                  }
                >
                  <ExternalLinkIcon />
                  Test scan
                </Button>
              </div>
            </div>
          )}
        </FramePanel>

        <FrameFooter className="flex-row gap-2 px-6 py-3.5">
          {live ? (
            <>
              <Button variant="outline" className="flex-1" onClick={issue}>
                <RefreshCwIcon />
                New code
              </Button>
              <Button variant="dark" className="flex-1" onClick={stop}>
                <SquareIcon />
                Stop
              </Button>
            </>
          ) : (
            <Button className="w-full" onClick={start}>
              <PlayIcon />
              Start check-in
            </Button>
          )}
        </FrameFooter>
      </Frame>

      {/* Present / absent */}
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-3">
          {metrics.map((item) => (
            <Frame
              key={item.label}
              className={cn(
                "rounded-2xl",
                item.tone === "warn" &&
                  "ring-primary/35 border-primary/50 ring-1",
              )}
            >
              <FramePanel className="rounded-xl p-4 sm:p-5">
                <span
                  className={cn(
                    "font-mono text-[10px] font-semibold tracking-[0.14em] uppercase",
                    item.tone === "warn"
                      ? "text-primary"
                      : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </span>
                <strong className="mt-3 block font-serif text-3xl leading-none font-extrabold tracking-tighter tabular-nums">
                  {item.value}
                </strong>
              </FramePanel>
            </Frame>
          ))}
        </div>

        {mode === "full" ? (
          <Frame className="rounded-2xl">
            <FramePanel className="flex flex-col gap-4 rounded-xl p-6">
              <FrameHeader className="flex-row items-start justify-between gap-3 p-0">
                <div className="space-y-1">
                  <FrameTitle className="font-serif text-lg font-bold tracking-[-0.02em]">
                    Absent members
                  </FrameTitle>
                  <FrameDescription className="text-xs">
                    {lastServiceDate
                      ? `Didn’t check in on ${format(parseISO(lastServiceDate), "EEEE d MMM")}.`
                      : "Shows up after the first check-in."}
                  </FrameDescription>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={
                    absent.length === 0 || !latestSessionId || sendingAll
                  }
                  isLoading={sendingAll}
                  loadingTxt="Sending.."
                  onClick={() => void remindAll()}
                >
                  <BellRingIcon aria-hidden="true" />
                  Remind all
                </Button>
              </FrameHeader>

              {absent.length === 0 ? (
                <p className="text-muted-foreground rounded-lg border border-dashed p-4 text-sm">
                  Nobody to follow up with yet.
                </p>
              ) : (
                <ul className="divide-border/70 divide-y">
                  {absent.map((m) => {
                    const reminder = reminderStates[reminderKey(m.id)];
                    const isSending = reminder?.status === "sending";
                    const isDone =
                      reminder?.status === "sent" ||
                      reminder?.status === "already";
                    return (
                      <li
                        key={m.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {m.firstName} {m.lastName}
                          </p>
                          <p className="text-muted-foreground truncate text-xs">
                            {m.lastAttended
                              ? `Last seen ${format(parseISO(m.lastAttended), "d MMM")}`
                              : "Hasn’t attended yet"}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={
                              !latestSessionId ||
                              sendingAll ||
                              isSending ||
                              isDone
                            }
                            isLoading={isSending}
                            loadingTxt="Sending.."
                            onClick={() => void remindMember(m)}
                          >
                            {isDone ? (
                              <CheckIcon aria-hidden="true" />
                            ) : (
                              <BellRingIcon aria-hidden="true" />
                            )}
                            {reminder?.status === "sent"
                              ? "Reminder sent"
                              : reminder?.status === "already"
                                ? "Already reminded"
                                : "Send reminder"}
                          </Button>
                          {reminder?.status === "error" && reminder.error && (
                            <span
                              role="alert"
                              className="text-destructive max-w-44 text-right text-[11px] leading-tight"
                            >
                              {reminder.error}
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </FramePanel>
          </Frame>
        ) : (
          <Frame className="rounded-2xl">
            <FramePanel className="flex flex-col gap-3 rounded-xl p-6">
              <FrameHeader className="gap-1 p-0">
                <FrameTitle className="font-serif text-lg font-bold tracking-[-0.02em]">
                  How it works
                </FrameTitle>
                <FrameDescription className="text-xs">
                  Quick guide for entrance check-in.
                </FrameDescription>
              </FrameHeader>
              <ol className="text-muted-foreground list-decimal space-y-1.5 pl-4 text-sm leading-relaxed">
                <li>Pick the service and press “Start check-in”.</li>
                <li>
                  Show the code at the entrance. It rotates every 30 seconds.
                </li>
                <li>
                  Members open “Scan to check in” on their dashboard and point
                  their camera at it.
                </li>
              </ol>
            </FramePanel>
          </Frame>
        )}
      </div>
    </div>
  );
}
