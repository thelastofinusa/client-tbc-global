import { NextResponse } from "next/server";
import { queryAllServices } from "~/sanity/queries/service.query";

export async function GET() {
  const services = await queryAllServices();
  return NextResponse.json({ services });
}
