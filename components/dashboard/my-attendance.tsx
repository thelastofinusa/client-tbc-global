import { format, parseISO } from "date-fns";
import {
  CalendarCheckIcon,
  HistoryIcon,
  PercentIcon,
  QrCodeIcon,
} from "lucide-react";
import Link from "next/link";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "~/components/reui/frame";
import type { MyAttendanceRecord } from "~/lib/dashboard/data";
import { Button } from "../shadcn/button";
import { StatCard } from "./stat-card";

export function MyAttendance({
  records,
  attendanceRate,
  lastAttended,
}: {
  records: MyAttendanceRecord[];
  attendanceRate: number;
  lastAttended: string | null;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Check-ins"
          value={records.length}
          hint="All time"
          icon={HistoryIcon}
        />
        <StatCard
          label="Attendance rate"
          value={`${attendanceRate}%`}
          hint="Last 8 weeks"
          icon={PercentIcon}
        />
        <StatCard
          label="Last attended"
          value={lastAttended ? format(parseISO(lastAttended), "d MMM") : "—"}
          hint="From church records"
          icon={CalendarCheckIcon}
        />
      </div>

      <Frame stacked className="rounded-2xl">
        <FramePanel className="flex flex-col gap-4 rounded-xl p-5 sm:p-6">
          <FrameHeader className="flex-row items-start justify-between gap-3 p-0">
            <div className="space-y-1">
              <FrameTitle className="font-serif text-lg font-bold tracking-[-0.02em]">
                Check-in history
              </FrameTitle>
              <FrameDescription className="text-xs">
                {records.length === 0
                  ? "Your recent scans will show up here."
                  : `${records.length} recorded ${records.length === 1 ? "check-in" : "check-ins"}.`}
              </FrameDescription>
            </div>
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/scan" />}
            >
              <QrCodeIcon className="size-3.5" />
              Scan in
            </Button>
          </FrameHeader>

          {records.length === 0 ? (
            <div className="border-border/70 bg-muted/25 flex flex-col items-start gap-3 rounded-xl border border-dashed p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-muted-foreground text-sm">
                You haven’t scanned in yet. Scan the code at church to see it
                here.
              </p>
              <Button
                size="sm"
                nativeButton={false}
                render={<Link href="/dashboard/scan" />}
              >
                <QrCodeIcon className="size-3.5" />
                Scan to check in
              </Button>
            </div>
          ) : (
            <ul className="divide-border/70 divide-y">
              {records.map((record) => {
                const when = [record.day, record.time]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <li
                    key={record.id}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {record.service}
                      </p>
                      {when && (
                        <p className="text-muted-foreground truncate text-xs">
                          {when}
                        </p>
                      )}
                    </div>
                    <span className="text-muted-foreground font-mono text-[11px] whitespace-nowrap tabular-nums">
                      {format(new Date(record.scannedAt), "d MMM, h:mm a")}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </FramePanel>

        {records.length > 0 && (
          <FrameFooter className="flex-row items-center justify-between gap-3 px-5 py-3 text-xs sm:px-6">
            <span className="text-muted-foreground">
              Showing all recorded check-ins
            </span>
            <span className="text-muted-foreground font-mono text-[10px] uppercase tabular-nums">
              {attendanceRate}% rate · 8w
            </span>
          </FrameFooter>
        )}
      </Frame>
    </div>
  );
}
