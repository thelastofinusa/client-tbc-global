import { type NextRequest, NextResponse } from "next/server";
import { queryAllSocials } from "~/sanity/queries/socials.query";

export async function GET(request: NextRequest) {
  const includeInactive =
    request.nextUrl.searchParams.get("includeInactive") === "true";

  const socials = await queryAllSocials({ onlyActive: !includeInactive });
  return NextResponse.json(
    { socials },
    {
      headers: {
        "Cache-Control": includeInactive
          ? "no-store"
          : "public, s-maxage=300, stale-while-revalidate=900",
      },
    },
  );
}
