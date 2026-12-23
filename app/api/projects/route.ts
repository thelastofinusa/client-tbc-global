import { NextResponse } from "next/server";
import {
  queryAllProjects,
  queryProjectCategories,
  queryProjectOptions,
} from "~/sanity/queries/project.query";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  if (scope === "options") {
    const options = await queryProjectOptions();
    return NextResponse.json({ options });
  }

  const [projects, categories] = await Promise.all([queryAllProjects(), queryProjectCategories()]);

  return NextResponse.json({ projects, categories });
}
