import { NextResponse } from "next/server";
import { queryAllServices } from "~/sanity/queries/service.query";

export async function GET() {
  const services = await queryAllServices();
  return NextResponse.json(
    { services },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
      },
    },
  );
}
