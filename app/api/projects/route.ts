import { NextResponse } from "next/server";
import {
  queryAllProjects,
  queryProjectCategories,
  queryProjectOptions,
} from "~/sanity/queries/project.query";

const cacheHeaders = {
  "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  if (scope === "options") {
    const options = await queryProjectOptions();
    return NextResponse.json({ options }, { headers: cacheHeaders });
  }

  const [projects, categories] = await Promise.all([
    queryAllProjects(),
    queryProjectCategories(),
  ]);

  return NextResponse.json({ projects, categories }, { headers: cacheHeaders });
}
