import { NextResponse } from "next/server";
import { queryPartnershipTracks } from "~/sanity/queries/partnershipTrack.query";

export async function GET() {
  const tracks = await queryPartnershipTracks();
  return NextResponse.json({ tracks });
}
