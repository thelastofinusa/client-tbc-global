import Anthropic from "@anthropic-ai/sdk";
import { FunctionCallingConfigMode, GoogleGenAI } from "@google/genai";
import { OpenAI } from "openai";

/* ------------------------------------------------------------------ */
/* Shared types                                                       */
/* ------------------------------------------------------------------ */

export type AIProviderName = "openai" | "claude" | "gemini" | "ollama";

export type ChatEvent =
  | { type: "text"; delta: string }
  | { type: "projects"; slugs: string[] }
  | { type: "provider"; name: AIProviderName }; // first chunk tells the client which provider served it

export interface ToolCall {
  id: string;
  name: string;
  args: unknown;
}

export type ChatMessage =
  | { role: "user"; content: string }
  | { role: "assistant"; content: string; toolCalls?: ToolCall[] }
  | { role: "tool"; toolCallId: string; name: string; content: string };

export interface ToolDef {
  name: "show_projects";
  description: string;
  parameters: {
    type: "object";
    properties: Record<string, unknown>;
    required: string[];
    additionalProperties?: boolean;
  };
}

interface ProviderStreamOpts {
  systemInstructions: string;
  messages: ChatMessage[];
  tools: ToolDef[];
}

interface StreamResult {
  events: AsyncGenerator<ChatEvent>;
  toolCalls: ToolCall[];
}

/* ------------------------------------------------------------------ */
/* Provider interface                                                 */
/* ------------------------------------------------------------------ */

export interface AIProvider {
  name: AIProviderName;
  stream(opts: ProviderStreamOpts): Promise<StreamResult>;
}

/* ------------------------------------------------------------------ */
/* OpenAI provider (Responses API)                                    */
/* ------------------------------------------------------------------ */

export class OpenAIProvider implements AIProvider {
  name = "openai" as const;
  private client: OpenAI;
  private model: string;

  constructor(model: string) {
    this.client = new OpenAI(); // reads OPENAI_API_KEY
    this.model = model;
  }

  async stream(opts: ProviderStreamOpts): Promise<StreamResult> {
    const toolCalls: ToolCall[] = [];

    const input: any[] = [];
    for (const m of opts.messages) {
      if (m.role === "user") {
        input.push({ type: "message", role: "user", content: m.content });
      } else if (m.role === "assistant") {
        if (m.content)
          input.push({
            type: "message",
            role: "assistant",
            content: m.content,
          });
        for (const tc of m.toolCalls ?? []) {
          input.push({
            type: "function_call",
            call_id: tc.id,
            name: tc.name,
            arguments: JSON.stringify(tc.args),
          });
        }
      } else if (m.role === "tool") {
        input.push({
          type: "function_call_output",
          call_id: m.toolCallId,
          output: m.content,
        });
      }
    }

    const tools: any[] = opts.tools.map((t) => ({
      type: "function",
      name: t.name,
      description: t.description,
      strict: true,
      parameters: t.parameters,
    }));

    const stream = await this.client.responses.create({
      model: this.model,
      instructions: opts.systemInstructions,
      input,
      tools,
      tool_choice: "auto" as const,
      reasoning: { effort: "low" },
      max_output_tokens: 2000,
      stream: true,
    });

    const events = (async function* () {
      let yieldedProvider = false;
      for await (const e of stream) {
        if (!yieldedProvider) {
          yieldedProvider = true;
          yield { type: "provider", name: "openai" };
        }
        if (e.type === "response.output_text.delta")
          yield { type: "text", delta: e.delta };
        else if (
          e.type === "response.output_item.done" &&
          e.item.type === "function_call"
        ) {
          toolCalls.push({
            id: e.item.call_id,
            name: e.item.name,
            args: JSON.parse(e.item.arguments ?? "{}"),
          });
        } else if (e.type === "response.failed" || e.type === "error") {
          console.error("[chat][openai]", e);
        }
      }
    })();

    return { events: events as AsyncGenerator<ChatEvent>, toolCalls };
  }
}

/* ------------------------------------------------------------------ */
/* Claude (Anthropic) provider                                        */
/* ------------------------------------------------------------------ */

export class ClaudeProvider implements AIProvider {
  name = "claude" as const;
  private client: Anthropic;
  private model: string;

  constructor(model: string) {
    this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    this.model = model;
  }

  async stream(opts: ProviderStreamOpts): Promise<StreamResult> {
    const toolCalls: ToolCall[] = [];

    const messages: any[] = opts.messages.map((m) => {
      if (m.role === "user") return { role: "user", content: m.content };
      if (m.role === "assistant") {
        return {
          role: "assistant",
          content: m.content,
          ...(m.toolCalls?.length
            ? {
                tool_calls: m.toolCalls.map((tc) => ({
                  id: tc.id,
                  name: tc.name,
                  input: tc.args,
                })),
              }
            : {}),
        };
      }
      return {
        role: "user",
        content: [
          {
            type: "tool_result",
            tool_use_id: m.toolCallId,
            content: m.content,
          },
        ],
      };
    });

    const tools = opts.tools.map((t) => ({
      name: t.name,
      description: t.description,
      input_schema: t.parameters,
    }));

    const stream = await this.client.messages.create({
      model: this.model,
      max_tokens: 2000,
      system: opts.systemInstructions,
      messages,
      tools,
      tool_choice: { type: "auto" },
      stream: true,
    });

    const events = (async function* () {
      let yieldedProvider = false;
      let currentCall: { id: string; name: string; input: string } | null =
        null;
      for await (const chunk of stream) {
        if (!yieldedProvider) {
          yieldedProvider = true;
          yield { type: "provider", name: "claude" };
        }
        switch (chunk.type) {
          case "content_block_start":
            if (chunk.content_block.type === "tool_use") {
              currentCall = {
                id: chunk.content_block.id,
                name: chunk.content_block.name,
                input: "",
              };
            }
            break;
          case "content_block_delta":
            if (chunk.delta.type === "text_delta")
              yield { type: "text", delta: chunk.delta.text };
            else if (chunk.delta.type === "input_json_delta" && currentCall)
              currentCall.input += chunk.delta.partial_json;
            break;
          case "content_block_stop":
            if (currentCall) {
              const args = (() => {
                try {
                  return JSON.parse(currentCall.input || "{}");
                } catch {
                  return {};
                }
              })();
              toolCalls.push({
                id: currentCall.id,
                name: currentCall.name,
                args,
              });
              currentCall = null;
            }
            break;
        }
      }
    })();

    return { events: events as AsyncGenerator<ChatEvent>, toolCalls };
  }
}

/* ------------------------------------------------------------------ */
/* Gemini (Google GenAI) provider                                     */
/* ------------------------------------------------------------------ */

export class GeminiProvider implements AIProvider {
  name = "gemini" as const;
  private client: GoogleGenAI;
  private model: string;

  constructor(model: string) {
    this.client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    this.model = model;
  }

  async stream(opts: ProviderStreamOpts): Promise<StreamResult> {
    const toolCalls: ToolCall[] = [];

    const contents: any[] = opts.messages.map((m) => {
      if (m.role === "user")
        return { role: "user", parts: [{ text: m.content }] };
      if (m.role === "assistant") {
        const parts: any[] = [];
        if (m.content) parts.push({ text: m.content });
        for (const tc of m.toolCalls ?? [])
          parts.push({ functionCall: { name: tc.name, args: tc.args } });
        return { role: "model", parts };
      }
      return {
        role: "user",
        parts: [
          {
            functionResponse: { name: m.name, response: { output: m.content } },
          },
        ],
      };
    });

    const tools = opts.tools.map((t) => ({
      functionDeclarations: [
        {
          name: t.name,
          description: t.description,
          parametersJsonSchema: t.parameters,
        },
      ],
    }));

    const stream = await this.client.models.generateContentStream({
      model: this.model,
      contents,
      config: {
        systemInstruction: opts.systemInstructions,
        tools,
        toolConfig: {
          functionCallingConfig: { mode: FunctionCallingConfigMode.AUTO },
        },
      },
    });

    const events = (async function* () {
      let yieldedProvider = false;
      for await (const chunk of stream) {
        if (!yieldedProvider) {
          yieldedProvider = true;
          yield { type: "provider", name: "gemini" };
        }
        for (const part of chunk.candidates?.[0]?.content?.parts ?? []) {
          if (part.text) yield { type: "text", delta: part.text };
          if (part.functionCall) {
            toolCalls.push({
              id: part.functionCall.id ?? "0",
              name: part.functionCall.name ?? "unknown",
              args: part.functionCall.args ?? {},
            });
          }
        }
      }
    })();

    return { events: events as AsyncGenerator<ChatEvent>, toolCalls };
  }
}

/* ------------------------------------------------------------------ */
/* Ollama provider (OpenAI-compatible chat/completions endpoint)      */
/* ------------------------------------------------------------------ */

export class OllamaProvider implements AIProvider {
  name = "ollama" as const;
  private client: OpenAI;
  private model: string;

  constructor(model: string) {
    const baseUrl = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434/v1";
    this.client = new OpenAI({ baseURL: baseUrl, apiKey: "ollama" });
    this.model = model;
  }

  async stream(opts: ProviderStreamOpts): Promise<StreamResult> {
    const toolCalls: ToolCall[] = [];

    const messages: any[] = opts.messages.map((m) => {
      if (m.role === "user") return { role: "user", content: m.content };
      if (m.role === "assistant") {
        return {
          role: "assistant",
          content: m.content ?? null,
          ...(m.toolCalls?.length
            ? {
                tool_calls: m.toolCalls.map((tc) => ({
                  id: tc.id,
                  type: "function",
                  function: {
                    name: tc.name,
                    arguments: JSON.stringify(tc.args),
                  },
                })),
              }
            : {}),
        };
      }
      return { role: "tool", tool_call_id: m.toolCallId, content: m.content };
    });

    const stream = await this.client.chat.completions.create({
      model: this.model,
      messages,
      tools: opts.tools.map((t) => ({
        type: "function" as const,
        function: {
          name: t.name,
          description: t.description,
          parameters: t.parameters,
        },
      })),
      tool_choice: "auto",
      stream: true,
      temperature: 0.7,
    });

    const events = (async function* () {
      let yieldedProvider = false;
      const pending = new Map<
        number,
        { id: string; name: string; args: string }
      >();
      for await (const chunk of stream) {
        const choice = chunk.choices?.[0];
        if (!choice) continue;
        if (!yieldedProvider) {
          yieldedProvider = true;
          yield { type: "provider", name: "ollama" };
        }
        const delta = choice.delta;
        if (delta.content) yield { type: "text", delta: delta.content };
        if (delta.tool_calls) {
          for (const tc of delta.tool_calls) {
            const idx = tc.index ?? 0;
            let call = pending.get(idx);
            if (!call) {
              call = { id: tc.id ?? idx.toString(), name: "", args: "" };
              pending.set(idx, call);
            }
            if (tc.function?.arguments) call.args += tc.function.arguments;
            if (tc.function?.name) call.name = tc.function.name;
          }
        }
      }
      for (const call of pending.values()) {
        try {
          toolCalls.push({
            id: call.id,
            name: call.name,
            args: JSON.parse(call.args || "{}"),
          });
        } catch {
          toolCalls.push({ id: call.id, name: call.name, args: {} });
        }
      }
    })();

    return { events: events as AsyncGenerator<ChatEvent>, toolCalls };
  }
}

/* ------------------------------------------------------------------ */
/* Factory                                                            */
/* ------------------------------------------------------------------ */

export function buildProvider(name: AIProviderName, model: string): AIProvider {
  switch (name) {
    case "openai":
      return new OpenAIProvider(model);
    case "claude":
      return new ClaudeProvider(model);
    case "gemini":
      return new GeminiProvider(model);
    case "ollama":
      return new OllamaProvider(model);
  }
}
