import { eq } from "drizzle-orm";
import { db } from "~/db";
import { services } from "~/db/schema";
import type { ChurchService } from "~/lib/dashboard/types";
import type { ServiceQueryResult } from "~/sanity/queries/service.query";
import { queryActiveServices } from "~/sanity/queries/service.query";

function formatServiceTimeRange(startTime: string, endTime: string): string {
  return `${startTime} – ${endTime}`;
}

function fromNeonService(row: typeof services.$inferSelect): ChurchService {
  return {
    id: row.id,
    name: row.title,
    kind: "weekly",
    day: row.weekday,
    time: formatServiceTimeRange(row.startTime, row.endTime),
    location: row.location?.name ?? "",
    expected: 0,
    attendanceEnabled: row.attendanceEnabled,
    weekday: row.weekday,
    startTime: row.startTime,
    endTime: row.endTime,
  };
}

function toChurchService(record: ServiceQueryResult): ChurchService {
  return {
    id: record._id,
    name: record.title ?? "",
    kind: "weekly",
    day: record.expression?.schedule ?? "",
    time: "",
    location: "",
    expected: 0,
    attendanceEnabled: record.attendanceEnabled ?? false,
  };
}

/** All active services from NeonDB (falling back to Sanity if none exist yet). */
export async function getServices(): Promise<ChurchService[]> {
  try {
    const rows = await db
      .select()
      .from(services)
      .where(eq(services.isActive, true))
      .orderBy(services.order, services.title);
    if (rows.length > 0) {
      return rows.map(fromNeonService);
    }
  } catch {
    // Fall back to Sanity if services table is unavailable.
  }

  const records = await queryActiveServices();
  return records.map(toChurchService);
}

/** A single service by its Neon ID (or Sanity _id fallback). */
export async function getServiceById(
  id: string,
): Promise<ChurchService | null> {
  try {
    const [row] = await db
      .select()
      .from(services)
      .where(eq(services.id, id))
      .limit(1);
    if (row) return fromNeonService(row);
  } catch {
    // Fall back to Sanity lookup.
  }

  const records = await queryActiveServices();
  const found = records.find((record) => record._id === id);
  if (found) return toChurchService(found);
  return null;
}
