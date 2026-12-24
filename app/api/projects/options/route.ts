import { NextResponse } from "next/server";
import { queryProjectOptions } from "~/sanity/queries/project.query";

export async function GET() {
  const projects = await queryProjectOptions();
  return NextResponse.json(
    { projects },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
      },
    },
  );
}
