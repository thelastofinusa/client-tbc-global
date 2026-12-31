import { createHash } from "node:crypto";
import { connection, NextResponse } from "next/server";
import * as z from "zod";
import { loadAiAgentLiveContext } from "~/lib/ai-agent/live-context";
import { buildAiAgentSystemPrompt } from "~/lib/ai-agent/prompt";
import {
  type AgentChatMessage,
  streamAgentReply,
} from "~/lib/ai-agent/providers";
import { getAiAgentRuntimeConfig } from "~/lib/ai-agent/settings";
import { auth } from "~/lib/auth/auth";
import { rateLimitDb } from "~/lib/rate-limiter";

const MAX_MESSAGE_CHARS = 2000;

const MAX_HISTORY_MESSAGES = 12;
const PER_MINUTE_LIMIT = 5;
const PER_DAY_LIMIT = 40;
const DAY_MS = 24 * 60 * 60 * 1000;

const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z
          .string()
          .trim()
          .min(1, "Message cannot be empty.")
          .max(
            MAX_MESSAGE_CHARS,
            `Messages must be ${MAX_MESSAGE_CHARS} characters or fewer.`,
          ),
      }),
    )
    .min(1, "A message is required.")
    .max(MAX_HISTORY_MESSAGES, "Conversation is too long."),
});

function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return (
    headers.get("x-real-ip") ??
    headers.get("cf-connecting-ip") ??
    headers.get("x-vercel-forwarded-for") ??
    "unknown"
  );
}

function hashValue(value: string): string {
  return createHash("sha256")
    .update(`${value}:${process.env.BETTER_AUTH_SECRET ?? "living-flames"}`)
    .digest("hex")
    .slice(0, 32);
}

function normalizeMessages(messages: AgentChatMessage[]): AgentChatMessage[] {
  const normalized: AgentChatMessage[] = [];
  for (const message of messages) {
    const previous = normalized[normalized.length - 1];
    if (previous && previous.role === message.role) {
      previous.content = `${previous.content}\n\n${message.content}`;
    } else {
      normalized.push({ ...message });
    }
  }
  while (normalized[0]?.role === "assistant") {
    normalized.shift();
  }
  return normalized.slice(-MAX_HISTORY_MESSAGES);
}

function rateLimitResponse(resetAt: number, scope: "minute" | "day") {
  const retryAfter = Math.max(1, Math.ceil((resetAt - Date.now()) / 1000));
  const message =
    scope === "minute"
      ? "You're sending messages too quickly. Please wait a moment before trying again."
      : "You've reached today's limit for the assistant. Please come back tomorrow.";
  return NextResponse.json(
    { error: message, retryAfter },
    {
      status: 429,
      headers: {
        "Cache-Control": "no-store",
        "Retry-After": String(retryAfter),
      },
    },
  );
}

export async function POST(request: Request) {
  await connection();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const messages = normalizeMessages(parsed.data.messages);
  if (messages.length === 0 || messages[messages.length - 1]?.role !== "user") {
    return NextResponse.json(
      { error: "The last message must come from the user." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const config = await getAiAgentRuntimeConfig().catch((error) => {
    console.error("Failed to load AI agent config:", error);
    return null;
  });
  if (!config) {
    return NextResponse.json(
      {
        error:
          "The assistant is currently unavailable. Please check back later.",
      },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  // Identify the caller by signed-in user when possible, otherwise by hashed IP.
  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);
  const ip = clientIp(request.headers);
  const identity = session?.user
    ? `user:${hashValue(session.user.id)}`
    : `ip:${hashValue(ip)}`;

  const minuteLimit = await rateLimitDb(`ai-agent:min:${identity}`, {
    limit: PER_MINUTE_LIMIT,
    windowMs: 60 * 1000,
  });
  if (!minuteLimit.allowed) {
    return rateLimitResponse(minuteLimit.resetAt, "minute");
  }

  const dayLimit = await rateLimitDb(`ai-agent:day:${identity}`, {
    limit: PER_DAY_LIMIT,
    windowMs: DAY_MS,
  });
  if (!dayLimit.allowed) {
    return rateLimitResponse(dayLimit.resetAt, "day");
  }

  let liveWebsiteData = "";
  try {
    liveWebsiteData = (await loadAiAgentLiveContext()).text;
  } catch (error) {
    console.error("Failed to load AI agent live context:", error);
  }

  const system = buildAiAgentSystemPrompt(liveWebsiteData);
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const delta of streamAgentReply({
          provider: config.provider,
          model: config.model,
          apiKey: config.apiKey,
          baseUrl: config.baseUrl,
          system,
          messages,
          signal: request.signal,
        })) {
          controller.enqueue(encoder.encode(delta));
        }
      } catch (error) {
        if (!request.signal.aborted) {
          console.error("AI agent chat failed:", error);
          controller.enqueue(
            encoder.encode(
              "\n\nSorry — the assistant couldn't finish that response. Please try again shortly.",
            ),
          );
        }
      } finally {
        try {
          controller.close();
        } catch {
          // Stream may already be cancelled by the client.
        }
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
