"use client";

import {
  MessageCircleIcon,
  RotateCcwIcon,
  SendIcon,
  SparklesIcon,
  SquareIcon,
  XIcon,
} from "lucide-react";
import * as React from "react";
import ReactMarkdown from "react-markdown";
import { Frame, FrameFooter, FramePanel } from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
import { AI_AGENT_STATUS_EVENT } from "~/lib/ai-agent/config";
import { cn } from "~/lib/utils";

type ChatRole = "user" | "assistant";

interface ChatEntry {
  id: string;
  role: ChatRole;
  content: string;
}

const MAX_MESSAGE_CHARS = 2000;

const SUGGESTIONS = [
  "What service times do you have?",
  "What is The Burning Church Global about?",
  "What upcoming events are there?",
  "How can I partner or volunteer?",
  "Tell me about Project Mount Zion",
] as const;

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function MessageContent({ content }: { content: string }) {
  return (
    <div className="text-sm leading-relaxed break-words">
      <ReactMarkdown
        components={{
          p: ({ children }) => (
            <p className="mb-2 whitespace-pre-wrap last:mb-0">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="mb-2 list-disc space-y-1 pl-4 last:mb-0">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-2 list-decimal space-y-1 pl-4 last:mb-0">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold">{children}</strong>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline underline-offset-2 hover:opacity-80"
            >
              {children}
            </a>
          ),
          code: ({ className, children, ...props }) => {
            const match = /language-([a-z0-9_-]+)/i.exec(className ?? "");
            const isBlock = Boolean(match) || String(children).includes("\n");

            if (!isBlock) {
              return (
                <code
                  className="bg-muted/80 rounded px-1 py-0.5 font-mono text-[11px]"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            return (
              <pre className="bg-navy text-cream my-2 overflow-x-auto rounded-lg p-3 font-mono text-xs leading-relaxed">
                {match?.[1] ? (
                  <span className="text-accent mb-1 block text-[10px] uppercase">
                    {match[1]}
                  </span>
                ) : null}
                <code {...props}>{String(children).replace(/\n$/, "")}</code>
              </pre>
            );
          },
          pre: ({ children }) => <>{children}</>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export function AiAgentWidget() {
  const [enabled, setEnabled] = React.useState<boolean | null>(null);
  const [open, setOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatEntry[]>([]);
  const [input, setInput] = React.useState("");
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const scrollRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const abortRef = React.useRef<AbortController | null>(null);

  const refreshStatus = React.useCallback(async () => {
    try {
      const res = await fetch("/api/ai-agent/status", { cache: "no-store" });
      if (!res.ok) throw new Error("Status request failed");
      const data = (await res.json()) as { enabled?: boolean };
      const nextEnabled = Boolean(data.enabled);
      setEnabled(nextEnabled);
      if (!nextEnabled) {
        setOpen(false);
      }
    } catch {
      setEnabled(false);
    }
  }, []);

  React.useEffect(() => {
    void refreshStatus();
    const onChange = () => void refreshStatus();
    window.addEventListener(AI_AGENT_STATUS_EVENT, onChange);
    window.addEventListener("focus", onChange);
    return () => {
      window.removeEventListener(AI_AGENT_STATUS_EVENT, onChange);
      window.removeEventListener("focus", onChange);
    };
  }, [refreshStatus]);

  React.useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll to the newest message whenever the conversation changes
  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, isStreaming, error]);

  React.useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => textareaRef.current?.focus(), 80);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  function resetConversation() {
    abortRef.current?.abort();
    setIsStreaming(false);
    setMessages([]);
    setError(null);
    setInput("");
  }

  function stopStreaming() {
    abortRef.current?.abort();
  }

  async function sendMessage(rawText: string) {
    const text = rawText.trim().slice(0, MAX_MESSAGE_CHARS);
    if (!enabled || !text || isStreaming) return;

    const history = [
      ...messages,
      { id: makeId(), role: "user" as const, content: text },
    ];
    const assistantId = makeId();

    setMessages([
      ...history,
      { id: assistantId, role: "assistant", content: "" },
    ]);
    setInput("");
    setError(null);
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let accumulated = "";

    const updateAssistant = (nextContent: string) => {
      setMessages((prev) =>
        prev.map((entry) =>
          entry.id === assistantId ? { ...entry, content: nextContent } : entry,
        ),
      );
    };

    try {
      const response = await fetch("/api/ai-agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: history.map(({ role, content }) => ({ role, content })),
        }),
      });

      if (!response.ok) {
        let message = "The assistant could not answer right now.";
        try {
          const body = (await response.json()) as { error?: string };
          if (body.error) message = body.error;
        } catch {
          // keep fallback message
        }
        throw new Error(message);
      }

      if (!response.body) {
        throw new Error("The assistant returned an empty response.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        updateAssistant(accumulated);
      }
      accumulated += decoder.decode();
      updateAssistant(accumulated);
      if (!accumulated.trim()) {
        throw new Error("The assistant returned an empty response.");
      }
    } catch (err) {
      if (controller.signal.aborted) {
        if (!accumulated.trim()) {
          setMessages((prev) =>
            prev.filter((entry) => entry.id !== assistantId),
          );
        }
        return;
      }
      setMessages((prev) => prev.filter((entry) => entry.id !== assistantId));
      setError(
        err instanceof Error
          ? err.message
          : "The assistant could not answer right now.",
      );
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setIsStreaming(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isStreaming) return;
    void sendMessage(input);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      if (!isStreaming) void sendMessage(input);
    }
  }

  if (!enabled) return null;

  const lastMessage = messages[messages.length - 1];

  return (
    <>
      {open ? (
        <section
          aria-label="TBCGM ministry assistant"
          className="fixed right-4 bottom-24 z-[70] flex h-[min(620px,calc(100dvh-8rem))] w-[calc(100vw-2rem)] max-w-[420px] flex-col sm:right-6"
        >
          <Frame stacked className="flex min-h-0 flex-1 flex-col rounded-2xl">
            <FramePanel className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl p-0">
              <header className="border-border/70 flex items-center gap-3 border-b px-4 py-3.5">
                <span className="bg-primary/10 text-primary border-primary/20 flex size-9 shrink-0 items-center justify-center rounded-xl border">
                  <SparklesIcon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate font-serif text-base font-bold tracking-[-0.02em]">
                    Flame Guide
                  </p>
                  <p className="text-muted-foreground truncate font-mono text-[10px] tracking-[0.12em] uppercase">
                    Ministry assistant
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={resetConversation}
                  disabled={messages.length === 0 && !error && !isStreaming}
                  aria-label="Start a new chat"
                  title="New chat"
                >
                  <RotateCcwIcon className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setOpen(false)}
                  aria-label="Close assistant"
                >
                  <XIcon className="size-4" aria-hidden="true" />
                </Button>
              </header>

              <div
                ref={scrollRef}
                role="log"
                aria-live="polite"
                className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4"
              >
                {messages.length === 0 && !error ? (
                  <div className="flex flex-col gap-4">
                    <div className="bg-background rounded-xl border p-3.5 text-sm leading-relaxed">
                      Hi! I&apos;m here to help you learn about The Burning
                      Church Global Ministries — our services, events, projects,
                      and ways to partner with us.
                    </div>
                    <div className="flex flex-col gap-2">
                      <p className="text-muted-foreground flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                        <SparklesIcon className="size-3" aria-hidden="true" />
                        Try asking
                      </p>
                      {SUGGESTIONS.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => void sendMessage(suggestion)}
                          className="bg-background hover:bg-muted/70 focus-visible:ring-ring rounded-xl border px-3 py-2 text-left text-xs leading-snug transition-colors focus-visible:ring-2 focus-visible:outline-none"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {messages.map((entry) => {
                  const isUser = entry.role === "user";
                  const isPending =
                    !isUser &&
                    isStreaming &&
                    entry.id === lastMessage?.id &&
                    !entry.content;
                  return (
                    <div
                      key={entry.id}
                      className={cn(
                        "flex",
                        isUser ? "justify-end" : "justify-start",
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[88%] rounded-xl px-3.5 py-2.5",
                          isUser
                            ? "bg-primary text-primary-foreground"
                            : "bg-background text-foreground border",
                        )}
                      >
                        {isPending ? (
                          <span
                            role="status"
                            className="text-muted-foreground inline-flex items-center gap-1 py-0.5"
                            aria-label="Assistant is typing"
                          >
                            <span className="bg-muted-foreground/60 size-1.5 animate-bounce rounded-full [animation-delay:-0.3s]" />
                            <span className="bg-muted-foreground/60 size-1.5 animate-bounce rounded-full [animation-delay:-0.15s]" />
                            <span className="bg-muted-foreground/60 size-1.5 animate-bounce rounded-full" />
                          </span>
                        ) : isUser ? (
                          <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                            {entry.content}
                          </p>
                        ) : (
                          <MessageContent content={entry.content} />
                        )}
                      </div>
                    </div>
                  );
                })}

                {error ? (
                  <div className="border-destructive/30 bg-destructive/5 text-destructive rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed">
                    {error}
                  </div>
                ) : null}
              </div>
            </FramePanel>

            <FrameFooter className="flex-col items-stretch gap-2 px-3.5 py-3">
              <form onSubmit={handleSubmit} className="flex items-end gap-2">
                <label htmlFor="ai-agent-input" className="sr-only">
                  Message the ministry assistant
                </label>
                <textarea
                  ref={textareaRef}
                  id="ai-agent-input"
                  value={input}
                  onChange={(event) =>
                    setInput(event.target.value.slice(0, MAX_MESSAGE_CHARS))
                  }
                  onKeyDown={handleKeyDown}
                  rows={1}
                  maxLength={MAX_MESSAGE_CHARS}
                  placeholder="Ask about services, events, projects..."
                  disabled={isStreaming}
                  className="bg-background focus-visible:border-ring focus-visible:ring-ring/50 max-h-28 min-h-10 flex-1 resize-none rounded-lg border px-3 py-2 text-sm leading-snug outline-none focus-visible:ring-3 disabled:opacity-60"
                />
                {isStreaming ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    onClick={stopStreaming}
                    aria-label="Stop generating"
                  >
                    <SquareIcon
                      className="size-4 fill-current"
                      aria-hidden="true"
                    />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!input.trim()}
                    aria-label="Send message"
                  >
                    <SendIcon className="size-4" aria-hidden="true" />
                  </Button>
                )}
              </form>
              <div className="text-muted-foreground flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.12em] uppercase">
                <span>Scoped to TBCGM ministry</span>
                {input.length > 1800 ? (
                  <span className="tabular-nums">
                    {input.length}/{MAX_MESSAGE_CHARS}
                  </span>
                ) : null}
              </div>
            </FrameFooter>
          </Frame>
        </section>
      ) : null}

      <Button
        type="button"
        size="icon-lg"
        onClick={() => {
          if (!open) void refreshStatus();
          setOpen((prev) => !prev);
        }}
        aria-label={
          open ? "Close ministry assistant" : "Open ministry assistant"
        }
        aria-expanded={open}
        className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-[70] size-13 rounded-full shadow-md"
      >
        {open ? (
          <XIcon className="size-5" aria-hidden="true" />
        ) : (
          <MessageCircleIcon className="size-5" aria-hidden="true" />
        )}
      </Button>
    </>
  );
}
