import { NextResponse } from "next/server";
import { queryProjectBySlug } from "~/sanity/queries/project.query";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/projects/[slug]">,
) {
  const { slug } = await context.params;
  const project = await queryProjectBySlug(slug);

  if (!project) {
    return NextResponse.json(
      { error: "Project not found" },
      {
        status: 404,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }

  return NextResponse.json(
    { project },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
      },
    },
  );
}
