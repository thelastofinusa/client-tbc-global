import type { Metadata } from "next";
import { queryAllProjects, queryProjectBySlug } from "~/sanity/queries/project.query";
import { ProjectDetailsFeed } from "./_components/project-details-feed";

export async function generateStaticParams() {
  try {
    const projects = await queryAllProjects();
    const validSlugs = projects
      .map((project) => project.slug)
      .filter((slug): slug is string => Boolean(slug));

    if (validSlugs.length > 0) {
      return validSlugs.map((slug) => ({ slug }));
    }
  } catch (err) {
    console.error("Could not list projects for static params:", err);
  }
  return [{ slug: "_" }];
}

export async function generateMetadata(props: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const project = await queryProjectBySlug(slug);

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}` },
  };
}

export const instant = false;

export default async function ProjectDetailsPage(props: PageProps<"/projects/[slug]">) {
  const { slug } = await props.params;

  return (
    <main className="bg-background text-foreground">
      <ProjectDetailsFeed slug={slug} />
    </main>
  );
}
