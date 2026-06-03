import { useRef, useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Sparkles, Plus, CornerDownLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuickCaptureProps {
  onCreated?: () => void;
  onPending?: (id: string, title: string) => void;
  onSettled?: (id: string) => void;
}

export function QuickCapture({
  onCreated,
  onPending,
  onSettled,
}: QuickCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const queryClient = useQueryClient();

  const createIssue = api.integrations.linear.createIssue.useMutation();
  const parseTask = api.integrations.ai.parseTask.useMutation();

  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      const active = document.activeElement;
      if (
        active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        (active as HTMLElement)?.isContentEditable
      )
        return;
      const text = e.clipboardData?.getData("text");
      if (text) {
        e.preventDefault();
        setValue((prev) => (prev ? `${prev}\n${text}` : text));
        inputRef.current?.focus();
      }
    };
    window.addEventListener("paste", handleGlobalPaste);
    return () => window.removeEventListener("paste", handleGlobalPaste);
  }, []);

  const handleSubmit = useCallback(
    async (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== "Enter" || !value.trim() || submitting) return;

      const raw = value.trim();
      setValue("");
      setSubmitting(true);

      const tempId = `pending-${Date.now()}`;
      onPending?.(tempId, raw.split("\n")[0].slice(0, 80));

      try {
        if (raw.includes("\n")) {
          const parseRes = await parseTask.mutateAsync({
            body: { rawText: raw },
          });
          const { title, description } =
            parseRes.status === 200
              ? parseRes.body
              : { title: raw.split("\n")[0].slice(0, 80), description: raw };
          await createIssue.mutateAsync({ body: { title, description } });
        } else {
          await createIssue.mutateAsync({ body: { title: raw } });
        }
        queryClient.invalidateQueries({ queryKey: ["linear-issues"] });
        onCreated?.();
      } catch {
        setValue(raw);
      } finally {
        setSubmitting(false);
        onSettled?.(tempId);
      }
    },
    [
      value,
      submitting,
      parseTask,
      createIssue,
      queryClient,
      onCreated,
      onPending,
      onSettled,
    ],
  );

  const isAI = value.includes("\n");

  return (
    <div
      className={cn(
        "group flex items-center gap-2.5 px-3 py-2 rounded-xl border transition-all duration-200",
        "bg-muted/10 border-foreground/6",
        "hover:border-foreground/10 hover:bg-muted/15",
        "focus-within:bg-background/50 focus-within:border-primary/25 focus-within:shadow-sm focus-within:shadow-primary/5",
        submitting && "pointer-events-none opacity-60",
      )}
    >
      <span className="shrink-0 text-muted-foreground/30 transition-colors group-focus-within:text-muted-foreground/50">
        {submitting ? (
          <Loader2 className="size-3.5 animate-spin text-primary/60" />
        ) : isAI ? (
          <Sparkles className="size-3.5 text-primary/50" />
        ) : (
          <Plus className="size-3.5" />
        )}
      </span>

      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleSubmit}
        placeholder="New issue…"
        disabled={submitting}
        className="flex-1 min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground/25 disabled:opacity-50"
      />

      {value && !submitting && (
        <CornerDownLeft className="size-3.5 shrink-0 text-muted-foreground/25 transition-opacity" />
      )}
    </div>
  );
}
