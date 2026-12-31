import "server-only";

import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenAI } from "@google/genai";
import { OpenAI } from "openai";
import { type AiAgentProviderId, DEFAULT_OLLAMA_BASE_URL } from "./config";

export interface AgentChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface StreamAgentReplyOptions {
  provider: AiAgentProviderId;
  model: string;
  apiKey: string | null;
  baseUrl?: string | null;
  system: string;
  messages: AgentChatMessage[];
  signal?: AbortSignal;
}

/** Streams plain-text deltas from the configured provider. */
export async function* streamAgentReply(
  options: StreamAgentReplyOptions,
): AsyncGenerator<string> {
  switch (options.provider) {
    case "openai":
      yield* streamOpenAI(options);
      return;
    case "claude":
      yield* streamClaude(options);
      return;
    case "gemini":
      yield* streamGemini(options);
      return;
    case "ollama":
      yield* streamOllama(options);
      return;
  }
}

async function* streamOpenAI(
  options: StreamAgentReplyOptions,
): AsyncGenerator<string> {
  const client = new OpenAI({ apiKey: options.apiKey ?? "" });
  const stream = await client.responses.create(
    {
      model: options.model,
      instructions: options.system,
      input: options.messages.map((message) => ({
        role: message.role,
        content: message.content,
      })),
      stream: true,
      max_output_tokens: 1200,
    },
    { signal: options.signal },
  );

  for await (const event of stream) {
    if (event.type === "response.output_text.delta") {
      yield event.delta;
    } else if (event.type === "response.failed") {
      throw new Error(
        event.response?.error?.message ?? "OpenAI returned a failed response.",
      );
    } else if (event.type === "error") {
      throw new Error(event.message ?? "OpenAI stream error.");
    }
  }
}

async function* streamClaude(
  options: StreamAgentReplyOptions,
): AsyncGenerator<string> {
  const client = new Anthropic({ apiKey: options.apiKey ?? "" });
  const stream = await client.messages.create(
    {
      model: options.model,
      max_tokens: 1200,
      system: options.system,
      messages: options.messages.map((message) => ({
        role: message.role,
        content: message.content,
      })),
      stream: true,
    },
    { signal: options.signal },
  );

  for await (const chunk of stream) {
    if (
      chunk.type === "content_block_delta" &&
      chunk.delta.type === "text_delta"
    ) {
      yield chunk.delta.text;
    }
  }
}

async function* streamGemini(
  options: StreamAgentReplyOptions,
): AsyncGenerator<string> {
  const client = new GoogleGenAI({ apiKey: options.apiKey ?? "" });
  const stream = await client.models.generateContentStream({
    model: options.model,
    contents: options.messages.map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    })),
    config: {
      systemInstruction: options.system,
      maxOutputTokens: 1200,
      abortSignal: options.signal,
    },
  });

  for await (const chunk of stream) {
    for (const part of chunk.candidates?.[0]?.content?.parts ?? []) {
      if (part.text) yield part.text;
    }
  }
}

function resolveOpenAICompatibleBaseUrl(baseUrl?: string | null): string {
  const raw = (baseUrl?.trim() || DEFAULT_OLLAMA_BASE_URL).replace(/\/+$/, "");
  return raw.endsWith("/v1") ? raw : `${raw}/v1`;
}

async function* streamOllama(
  options: StreamAgentReplyOptions,
): AsyncGenerator<string> {
  const client = new OpenAI({
    baseURL: resolveOpenAICompatibleBaseUrl(options.baseUrl),
    apiKey: options.apiKey || "ollama",
  });

  const stream = await client.chat.completions.create(
    {
      model: options.model,
      messages: [
        { role: "system", content: options.system },
        ...options.messages.map((message) => ({
          role: message.role,
          content: message.content,
        })),
      ],
      max_tokens: 1200,
      stream: true,
    },
    { signal: options.signal },
  );

  for await (const chunk of stream) {
    const delta = chunk.choices?.[0]?.delta?.content;
    if (delta) yield delta;
  }
}
