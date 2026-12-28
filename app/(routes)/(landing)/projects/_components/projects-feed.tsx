/** biome-ignore-all lint/suspicious/noArrayIndexKey: <explanation> */
"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "~/components/shadcn/card";
import { Skeleton } from "~/components/shadcn/skeleton";
import { Container } from "~/components/shared/container";
import type {
  ProjectCategoryItem,
  ProjectQueryResult,
} from "~/sanity/queries/project.query";
import { Filters } from "./filters";

function ProjectsListSkeleton() {
  return (
    <section className="bg-secondary py-14 md:py-20" aria-busy="true">
      <Container>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-10 w-14 rounded-full" />
            <Skeleton className="h-10 w-24 rounded-full" />
            <Skeleton className="h-10 w-28 rounded-full" />
            <Skeleton className="h-10 w-20 rounded-full" />
          </div>
        </div>
      </Container>

      <Container size="lg">
        <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card
              key={i}
              className="bg-card flex h-full flex-col rounded-2xl p-0"
            >
              <CardHeader className="border-line flex flex-row items-center justify-between border-b border-dashed px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <Skeleton className="h-5 w-20 rounded-md" />
                  <Skeleton className="h-4 w-24 rounded-md" />
                </div>
                <Skeleton className="h-4 w-14 rounded-full" />
              </CardHeader>
              <CardContent className="flex-1 space-y-4 px-6 pt-6 pb-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-7 w-3/4" />
                  </div>
                  <Skeleton className="size-16 shrink-0 rounded-lg" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col items-stretch gap-4 px-6 pb-6">
                <Skeleton className="h-16 w-full rounded-xl" />
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function ProjectsFeed() {
  const [projects, setProjects] = React.useState<ProjectQueryResult[]>([]);
  const [categories, setCategories] = React.useState<ProjectCategoryItem[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;

    fetch("/api/projects", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{
          projects?: ProjectQueryResult[];
          categories?: ProjectCategoryItem[];
        }>;
      })
      .then((data) => {
        if (!active) return;
        setProjects(data.projects ?? []);
        setCategories(data.categories ?? []);
      })
      .catch(() => {
        if (!active) return;
        setProjects([]);
        setCategories([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) return <ProjectsListSkeleton />;

  return <Filters projects={projects} categories={categories} />;
}
