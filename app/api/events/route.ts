import { NextResponse } from "next/server";
import { queryUpcomingEvents } from "~/sanity/queries/event.query";

export async function GET() {
  try {
    const events = await queryUpcomingEvents();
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
