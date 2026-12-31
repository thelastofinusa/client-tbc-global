import { connection, NextResponse } from "next/server";
import { isAiAgentAvailable } from "~/lib/ai-agent/settings";

export async function GET() {
  await connection();
  try {
    const enabled = await isAiAgentAvailable();
    return NextResponse.json(
      { enabled },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/ai-agent/status failed:", error);
    return NextResponse.json(
      { enabled: false },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }
}
