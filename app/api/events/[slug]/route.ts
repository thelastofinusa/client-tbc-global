import { NextResponse } from "next/server";
import { queryEventBySlug } from "~/sanity/queries/event.query";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const event = await queryEventBySlug(decodeURIComponent(slug));

  if (!event) {
    return NextResponse.json(
      { error: "Failed to load events" },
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
}
