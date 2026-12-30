import type { ChurchService } from "~/lib/dashboard/types";
import type { ServiceQueryResult } from "~/sanity/queries/service.query";
import { queryActiveServices } from "~/sanity/queries/service.query";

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

/** All active services from Sanity, mapped to the dashboard ChurchService shape. */
export async function getServices(): Promise<ChurchService[]> {
  const records = await queryActiveServices();
  return records.map(toChurchService);
}

/** A single service by its Sanity _id. */
export async function getServiceById(
  id: string,
): Promise<ChurchService | null> {
  const records = await queryActiveServices();
  const found = records.find((record) => record._id === id);
  if (found) return toChurchService(found);
  return null;
}
