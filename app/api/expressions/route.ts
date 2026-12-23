import { NextResponse } from "next/server";
import { queryAllExpressions } from "~/sanity/queries/expressions.query";

export async function GET() {
  const expressions = await queryAllExpressions();
  return NextResponse.json({ expressions });
}
