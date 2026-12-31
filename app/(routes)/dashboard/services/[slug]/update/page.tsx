import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import React from "react";
import { dashboardNavData } from "~/components/dashboard/nav-config";
import { PageHeader } from "~/components/dashboard/page-header";
import { RoleGate } from "~/components/dashboard/role-gate";
import { ServiceForm } from "~/components/dashboard/service-form";
import { getDashboardViewer } from "~/lib/dashboard/access";
import type { DashboardSection } from "~/lib/dashboard/access-control";
import { updateService } from "~/lib/dashboard/actions";
import { getServiceBySlug } from "~/lib/dashboard/data";

const navItem = dashboardNavData("/dashboard/services");

export const instant = false;

export const metadata: Metadata = {
  title: "Edit Service",
  description: "Edit an existing service.",
};

async function Content({ params }: { params: Promise<{ slug: string }> }) {
  const viewer = await getDashboardViewer();
  if (!viewer) return null;

  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();
  const serviceId = service.id;

  async function handleSubmit(input: {
    title: string;
    slug: string;
    description?: string;
    weekday: string;
    startTime: string;
    endTime: string;
    location?: { name?: string; mapProvider?: string; mapUrl?: string };
    featured?: boolean;
    attendanceEnabled?: boolean;
    isActive?: boolean;
    order?: number;
  }) {
    "use server";
    await updateService(serviceId, input);
    redirect("/dashboard/services");
  }

  return (
    <React.Fragment>
      <PageHeader
        eyebrow="Services"
        title="Edit Service"
        description={`Update details for "${service.title}".`}
      />
      <div className="max-w-3xl">
        <ServiceForm service={service} onSubmit={handleSubmit} />
      </div>
    </React.Fragment>
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <RoleGate section={navItem?.section as DashboardSection}>
      <Content params={params} />
    </RoleGate>
  );
}
