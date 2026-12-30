import { NextResponse } from "next/server";
import { querySiteSettings } from "~/sanity/queries/siteSettings.query";

const cacheHeaders = {
  "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
};

export async function GET() {
  const settings = await querySiteSettings();
  return NextResponse.json({ settings }, { headers: cacheHeaders });
}
