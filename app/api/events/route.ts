import { NextResponse } from "next/server";
import { createEvent } from "~/lib/dashboard/actions";
import { getEvents } from "~/lib/dashboard/data";
import { type EventInput, eventSchema } from "~/lib/validators/event";

export async function GET() {
  try {
    const events = await getEvents();
    return NextResponse.json(
      { events },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
        },
      },
    );
  } catch (error) {
    console.error("GET /api/events failed:", error);
    return NextResponse.json(
      { events: [], error: "Failed to load events" },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}

async function parseBody(request: Request): Promise<EventInput> {
  const body = await request.json();
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid event data.");
  }
  return parsed.data;
}

export async function POST(request: Request) {
  try {
    const data = await parseBody(request);
    const result = await createEvent(data);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create event.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
