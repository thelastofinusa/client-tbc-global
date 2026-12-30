import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "~/db";
import { eventRegistrations } from "~/db/schema";
import { eventRegistrationSchema } from "~/lib/validators/event-registration";
import { queryEventBySlug } from "~/sanity/queries/event.query";

function generateTicketCode() {
  return `TBCG-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .substring(2, 7)
    .toUpperCase()}`;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const body = await request.json();

    const validation = eventRegistrationSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        {
          error: validation.error.issues
            .map((issue) => issue.message)
            .join(", "),
        },
        { status: 400 },
      );
    }

    const { fullName, email, phone, partySize, answers } = validation.data;
    const normalizedEmail = email.toLowerCase();

    const event = await queryEventBySlug(slug);
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    if (event.isCancelled) {
      return NextResponse.json(
        { error: "This event has been cancelled." },
        { status: 400 },
      );
    }

    if (!event.registrationEnabled) {
      return NextResponse.json(
        { error: "Registration is not enabled for this event." },
        { status: 400 },
      );
    }

    if (event.registrationClosesAt) {
      const closesAt = new Date(event.registrationClosesAt);
      if (!Number.isNaN(closesAt.getTime()) && new Date() > closesAt) {
        return NextResponse.json(
          { error: "Registration has closed for this event." },
          { status: 400 },
        );
      }
    }

    const result = await db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: eventRegistrations.id })
        .from(eventRegistrations)
        .where(
          and(
            eq(eventRegistrations.eventId, event._id),
            eq(eventRegistrations.email, normalizedEmail),
          ),
        );

      if (existing) {
        return {
          error: "You have already registered for this event.",
        } as const;
      }

      const [capacityResult] = await tx
        .select({
          total: sql<string>`coalesce(sum(${eventRegistrations.partySize}), 0)`,
        })
        .from(eventRegistrations)
        .where(
          and(
            eq(eventRegistrations.eventId, event._id),
            eq(eventRegistrations.status, "registered"),
          ),
        );

      const totalRegistered = Number(capacityResult?.total ?? 0);
      const capacity = event.capacity ?? null;
      const status: "registered" | "waitlisted" =
        capacity !== null && totalRegistered + partySize > capacity
          ? "waitlisted"
          : "registered";

      const [registration] = await tx
        .insert(eventRegistrations)
        .values({
          eventId: event._id,
          eventTitle: event.title?.trim() || "Event",
          eventStartsAt: event.startsAt ? new Date(event.startsAt) : null,
          fullName,
          email: normalizedEmail,
          phone: phone?.trim() || null,
          partySize,
          status,
          ticketCode: generateTicketCode(),
          answers: answers ?? {},
        })
        .returning();

      return { registration } as const;
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const { registration } = result;
    return NextResponse.json({
      success: true,
      registration: {
        id: registration.id,
        ticketCode: registration.ticketCode,
        status: registration.status,
        eventTitle: registration.eventTitle,
        eventStartsAt: registration.eventStartsAt,
      },
    });
  } catch (error) {
    console.error("Event registration failed:", error);
    return NextResponse.json(
      { error: "Failed to process registration." },
      { status: 500 },
    );
  }
}
