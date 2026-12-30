import { subDays } from "date-fns";
import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "~/db";
import {
  attendanceRecords,
  members,
  supporterPayments,
  supporters,
} from "~/db/schema";

export const REPORT_RANGES = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "1y", label: "Last 12 months" },
] as const;

export type ReportRange = (typeof REPORT_RANGES)[number]["value"];

export function parseReportRange(value?: string | null): ReportRange {
  const match = REPORT_RANGES.find((range) => range.value === value);
  return match?.value ?? "30d";
}

function startDateFor(range: ReportRange) {
  const now = new Date();
  switch (range) {
    case "7d":
      return subDays(now, 7);
    case "90d":
      return subDays(now, 90);
    case "1y":
      return subDays(now, 365);
    default:
      return subDays(now, 30);
  }
}

export type AttendancePoint = { date: string; checkIns: number };
export type GivingPoint = { date: string; amountNaira: number };
export type GivingByProject = {
  projectTitle: string;
  amountNaira: number;
};
export type MemberGrowthPoint = {
  date: string;
  pending: number;
  approved: number;
  other: number;
};

export type ReportsData = {
  range: ReportRange;
  startDate: string;
  attendance: AttendancePoint[];
  giving: GivingPoint[];
  givingByProject: GivingByProject[];
  memberGrowth: MemberGrowthPoint[];
  totals: {
    checkIns: number;
    confirmedSupporters: number;
    givenNaira: number;
    members: number;
  };
};

const toNumber = (value: unknown) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

export async function getReportsData(range: ReportRange): Promise<ReportsData> {
  const start = startDateFor(range);

  const attendanceDay = sql<string>`to_char(${attendanceRecords.checkedInAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`;
  const givingDay = sql<string>`to_char(${supporterPayments.paidAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`;
  const memberDay = sql<string>`to_char(${members.createdAt} AT TIME ZONE 'UTC', 'YYYY-MM-DD')`;

  const [
    attendanceRows,
    givingRows,
    givingByProjectRows,
    memberRows,
    [confirmedCount],
    [memberCount],
  ] = await Promise.all([
    db
      .select({
        date: attendanceDay,
        checkIns: sql<string>`count(*)`,
      })
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.status, "present"),
          gte(attendanceRecords.checkedInAt, start),
        ),
      )
      .groupBy(attendanceDay)
      .orderBy(attendanceDay),
    db
      .select({
        date: givingDay,
        totalKobo: sql<string>`coalesce(sum(${supporterPayments.amountKobo}), 0)`,
      })
      .from(supporterPayments)
      .where(gte(supporterPayments.paidAt, start))
      .groupBy(givingDay)
      .orderBy(givingDay),
    db
      .select({
        projectTitle: sql<string>`coalesce(${supporters.projectTitle}, 'Unassigned')`,
        totalKobo: sql<string>`coalesce(sum(${supporterPayments.amountKobo}), 0)`,
      })
      .from(supporterPayments)
      .innerJoin(supporters, eq(supporterPayments.supporterId, supporters.id))
      .where(gte(supporterPayments.paidAt, start))
      .groupBy(sql`coalesce(${supporters.projectTitle}, 'Unassigned')`)
      .orderBy(sql`coalesce(sum(${supporterPayments.amountKobo}), 0) desc`),
    db
      .select({
        date: memberDay,
        status: members.status,
        count: sql<string>`count(*)`,
      })
      .from(members)
      .where(gte(members.createdAt, start))
      .groupBy(memberDay, members.status)
      .orderBy(memberDay),
    db
      .select({ n: sql<string>`count(*)` })
      .from(supporters)
      .where(eq(supporters.status, "confirmed")),
    db.select({ n: sql<string>`count(*)` }).from(members),
  ]);

  const memberBuckets = new Map<string, MemberGrowthPoint>();
  for (const row of memberRows) {
    const bucket = memberBuckets.get(row.date) ?? {
      date: row.date,
      pending: 0,
      approved: 0,
      other: 0,
    };
    const n = toNumber(row.count);
    if (row.status === "pending") bucket.pending += n;
    else if (row.status === "approved") bucket.approved += n;
    else bucket.other += n;
    memberBuckets.set(row.date, bucket);
  }

  const attendance = attendanceRows.map((row) => ({
    date: row.date,
    checkIns: toNumber(row.checkIns),
  }));
  const giving = givingRows.map((row) => ({
    date: row.date,
    amountNaira: toNumber(row.totalKobo) / 100,
  }));
  const givingByProject = givingByProjectRows.map((row) => ({
    projectTitle: row.projectTitle,
    amountNaira: toNumber(row.totalKobo) / 100,
  }));

  return {
    range,
    startDate: start.toISOString(),
    attendance,
    giving,
    givingByProject,
    memberGrowth: [...memberBuckets.values()],
    totals: {
      checkIns: attendance.reduce((sum, point) => sum + point.checkIns, 0),
      confirmedSupporters: toNumber(confirmedCount?.n),
      givenNaira: giving.reduce((sum, point) => sum + point.amountNaira, 0),
      members: toNumber(memberCount?.n),
    },
  };
}
