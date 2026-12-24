import { format, parseISO } from "date-fns";
import { and, count, countDistinct, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "~/db";
import { attendanceRecords, members } from "~/db/schema";

export async function getPendingCount(): Promise<number> {
  const [row] = await db.select({ n: count() }).from(members).where(eq(members.status, "pending"));
  return row?.n ?? 0;
}
