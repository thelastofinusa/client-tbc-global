import { NextResponse } from "next/server";
import { queryAllExpressions } from "~/sanity/queries/expressions.query";

export async function GET() {
  const expressions = await queryAllExpressions();
  return NextResponse.json(
    { expressions },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
      },
    },
  );
}
