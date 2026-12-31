import { NextResponse } from "next/server";
import { createService } from "~/lib/dashboard/actions";
import { getServices } from "~/lib/dashboard/data";
import { type ServiceInput, serviceSchema } from "~/lib/validators/service";

export async function GET() {
  try {
    const services = await getServices();
    return NextResponse.json(
      { services },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
        },
      },
    );
  } catch (error) {
    console.error("GET /api/services failed:", error);
    return NextResponse.json(
      { services: [], error: "Failed to load services" },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}

async function parseBody(request: Request): Promise<ServiceInput> {
  const body = await request.json();
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid service data.");
  }
  return parsed.data;
}

export async function POST(request: Request) {
  try {
    const data = await parseBody(request);
    const result = await createService(data);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create service.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
