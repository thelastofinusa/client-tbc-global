import { NextResponse } from "next/server";
import { deleteService, updateService } from "~/lib/dashboard/actions";
import { getServiceBySlug } from "~/lib/dashboard/data";
import { type ServiceInput, serviceSchema } from "~/lib/validators/service";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  try {
    const service = await getServiceBySlug(slug);
    if (!service) {
      return NextResponse.json(
        { error: "Service not found" },
        {
          status: 404,
          headers: {
            "Cache-Control": "no-store",
          },
        },
      );
    }
    return NextResponse.json(
      { service },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
        },
      },
    );
  } catch (error) {
    console.error(`GET /api/services/${slug} failed:`, error);
    return NextResponse.json(
      { error: "Failed to load service" },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}

async function parseBody(request: Request): Promise<Partial<ServiceInput>> {
  const body = await request.json();
  const parsed = serviceSchema.partial().safeParse(body);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid service data.");
  }
  return parsed.data;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  try {
    const service = await getServiceBySlug(slug);
    if (!service) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }
    const data = await parseBody(request);
    const result = await updateService(service.id, data);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update service.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  try {
    const service = await getServiceBySlug(slug);
    if (!service) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }
    const result = await deleteService(service.id);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete service.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
