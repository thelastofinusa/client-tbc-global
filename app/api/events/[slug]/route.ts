import { NextResponse } from "next/server";
import { deleteEvent, updateEvent } from "~/lib/dashboard/actions";
import { getEventBySlug } from "~/lib/dashboard/data";
import { type EventInput, eventSchema } from "~/lib/validators/event";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  try {
    const event = await getEventBySlug(slug);
    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        {
          status: 404,
          headers: {
            "Cache-Control": "no-store",
          },
        },
      );
    }
    return NextResponse.json(
      { event },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
        },
      },
    );
  } catch (error) {
    console.error(`GET /api/events/${slug} failed:`, error);
    return NextResponse.json(
      { error: "Failed to load event" },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}

async function parseBody(request: Request): Promise<Partial<EventInput>> {
  const body = await request.json();
  const parsed = eventSchema.partial().safeParse(body);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid event data.");
  }
  return parsed.data;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  try {
    const event = await getEventBySlug(slug);
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }
    const data = await parseBody(request);
    const result = await updateEvent(event.id, data);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update event.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  try {
    const event = await getEventBySlug(slug);
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }
    const result = await deleteEvent(event.id);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete event.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
