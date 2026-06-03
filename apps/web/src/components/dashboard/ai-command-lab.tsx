import { useState, useRef, useEffect, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Terminal,
  Send,
  Loader2,
  ChevronRight,
  Minus,
  SquareSplitVertical,
} from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import z from "zod";
import { contract } from "@flow/contract";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AICommandLabProps {
  issues?: z.infer<
    (typeof contract.integrations.linear.getIssues.responses)[200]
  >;
  isFloating?: boolean;
  onToggleFloat?: () => void;
}

const QUICK_COMMANDS = [
  "Summarize my backlog",
  "Draft release notes",
  "Identify blockers",
  "Generate standup update",
];

export function AICommandLab({
  issues = [],
  isFloating = false,
  onToggleFloat,
}: AICommandLabProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Flow Command Lab initialized. Ready to execute automation tasks.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { mutate: generate, isPending } =
    api.integrations.ai.generate.useMutation();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = useCallback(
    (overrideInput?: string) => {
      const text = overrideInput ?? input;
      if (!text.trim() || isPending) return;

      setMessages((prev) => [...prev, { role: "user", content: text }]);
      setInput("");

      const contextStr =
        issues.length > 0
          ? `\n\nContext (current Linear issues):\n${JSON.stringify(
              issues.map((i) => ({
                id: i.identifier,
                title: i.title,
                status: i.status,
              })),
              null,
              2,
            )}`
          : "";

      const systemPrefix = `You are an AI engineering assistant embedded in an engineering cockpit called Flow. Answer concisely and practically. Avoid markdown headers or code blocks unless explicitly asked.`;
      const fullPrompt = `${systemPrefix}\n\nUser request: ${text}${contextStr}`;

      generate(
        { body: { prompt: fullPrompt } },
        {
          onSuccess: (data) => {
            const content =
              data.status === 200
                ? data.body.text
                : "Error: Unexpected response from AI.";
            setMessages((prev) => [...prev, { role: "assistant", content }]);
          },
          onError: () => {
            setMessages((prev) => [
              ...prev,
              {
                role: "assistant",
                content: "Error: Connection to AI service lost.",
              },
            ]);
          },
        },
      );
    },
    [input, isPending, issues, generate],
  );

  if (isFloating && isCollapsed) {
    return (
      <button
        onClick={() => setIsCollapsed(false)}
        className="border border-accent fixed bottom-6 right-6 z-50 size-11 rounded-xl bg-primary-foreground shadow-[0_0_20px_-5px_rgba(var(--primary),0.5)] flex items-center justify-center text-primary hover:scale-110 active:scale-95 transition-all duration-300 group overflow-hidden"
        title="Open Command Lab"
      >
        <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity" />
        <Terminal className="size-5" />
      </button>
    );
  }

  return (
    <Card
      className={cn(
        "border-foreground/10 bg-white dark:bg-[#0a0a0a] text-zinc-600 dark:text-zinc-300 flex flex-col font-mono overflow-hidden transition-all duration-500 ease-in-out",
        isFloating
          ? "fixed bottom-8 right-8 z-50 w-[400px] h-[500px] shadow-2xl dark:shadow-[0_0_50px_-12px_rgba(0,0,0,0.8)] border-primary/20 backdrop-blur-xl bg-white/90 dark:bg-black/80"
          : "h-full min-h-[440px] shadow-sm",
      )}
    >
      {/* Title Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-foreground/5 bg-zinc-50 dark:bg-zinc-900/60 shrink-0 select-none cursor-default">
        <div className="flex items-center gap-2">
          <Terminal
            className={cn(
              "size-4",
              isFloating
                ? "text-primary"
                : "text-emerald-600 dark:text-emerald-500",
            )}
          />
          <span className="text-[10px] font-bold tracking-[0.2em] text-zinc-500 dark:text-zinc-400 uppercase">
            Command Lab {isFloating && "(Floating)"}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {isFloating && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsCollapsed(true)}
              className="size-7 text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-white/5 transition-colors"
              title="Minimize to Bubble"
            >
              <Minus className="size-3.5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleFloat}
            className="size-7 text-zinc-400 dark:text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200/50 dark:hover:bg-white/5 transition-colors"
            title={isFloating ? "Dock to Dashboard" : "Pop out to Float"}
          >
            <SquareSplitVertical
              className={cn(
                "size-3.5 transition-transform duration-300",
                isFloating && "rotate-180",
              )}
            />
          </Button>
        </div>
      </div>

      {/* Output */}
      <CardContent className="flex-1 p-0 overflow-hidden flex flex-col min-h-0">
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar text-sm min-h-0"
        >
          {messages.map((msg, i) => (
            <div key={i} className="flex gap-2.5">
              <div className="shrink-0 pt-0.5 w-4">
                {msg.role === "assistant" ? (
                  <ChevronRight className="size-3.5 text-emerald-600 dark:text-emerald-500" />
                ) : (
                  <span className="text-zinc-400 dark:text-zinc-500 text-xs font-bold leading-tight">
                    $
                  </span>
                )}
              </div>
              <p
                className={cn(
                  "whitespace-pre-wrap wrap-break-words leading-relaxed",
                  msg.role === "user"
                    ? "text-zinc-900 dark:text-zinc-100"
                    : "text-zinc-500 dark:text-zinc-400",
                )}
              >
                {msg.content}
              </p>
            </div>
          ))}

          {isPending && (
            <div className="flex gap-2.5">
              <div className="shrink-0 pt-0.5 w-4">
                <ChevronRight className="size-3.5 text-emerald-600 dark:text-emerald-500" />
              </div>
              <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500 text-xs">
                <Loader2 className="size-3 animate-spin" />
                <span className="animate-pulse">Executing…</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Commands */}
        <div className="px-4 pt-3 pb-2 flex flex-wrap gap-1.5 border-t border-foreground/5 shrink-0">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              onClick={() => handleSend(cmd)}
              disabled={isPending}
              className="text-[10px] px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors border border-zinc-200 dark:border-zinc-700 disabled:opacity-40"
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="px-4 pb-3 shrink-0">
          <div className="relative flex items-center">
            <span className="absolute left-3 text-emerald-600 dark:text-emerald-500 font-bold text-sm select-none">
              &gt;
            </span>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Enter command or natural language request…"
              className="pl-8 pr-10 bg-zinc-50/50 dark:bg-transparent border-zinc-200 dark:border-zinc-800 focus-visible:ring-emerald-500/30 text-zinc-900 dark:text-zinc-100 rounded-lg h-10 font-mono text-sm placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
            />
            <Button
              size="icon"
              variant="ghost"
              onClick={() => handleSend()}
              disabled={!input.trim() || isPending}
              className="absolute right-1 size-8 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-500 disabled:opacity-30"
            >
              <Send className="size-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
