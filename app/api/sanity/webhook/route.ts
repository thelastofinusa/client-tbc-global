import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

function extractSecret(request: NextRequest): string | null {
  const headerSecret =
    request.headers.get("x-sanity-webhook-secret") ??
    request.headers.get("sanity-webhook-secret");
  if (headerSecret) return headerSecret.trim();

  const authHeader = request.headers.get("authorization");
  if (authHeader?.toLowerCase().startsWith("bearer ")) {
    return authHeader.slice(7).trim();
  }

  const querySecret = request.nextUrl.searchParams.get("secret");
  return querySecret ? querySecret.trim() : null;
}

function secretsMatch(provided: string, expected: string): boolean {
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(request: NextRequest) {
  const expectedSecret = process.env.SANITY_WEBHOOK_SECRET?.trim();
  if (!expectedSecret) {
    return NextResponse.json(
      { error: "Sanity webhook secret is not configured." },
      { status: 500 },
    );
  }

  const providedSecret = extractSecret(request);
  if (!providedSecret || !secretsMatch(providedSecret, expectedSecret)) {
    return NextResponse.json(
      { error: "Invalid webhook secret." },
      { status: 401 },
    );
  }

  revalidateTag("sanity", { expire: 0 });

  return NextResponse.json(
    { revalidated: true, tag: "sanity" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
