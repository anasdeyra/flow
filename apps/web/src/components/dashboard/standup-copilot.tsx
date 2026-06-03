import { useState } from "react";
import { Sparkles, Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { api } from "@/lib/api";
import { useDashboard } from "@/components/layout/DashboardLayout";

type State = "idle" | "generating" | "done";

export function StandupCopilot() {
  const { issues, isAIEnabled } = useDashboard();
  const [state, setState] = useState<State>("idle");
  const [markdown, setMarkdown] = useState("");
  const [context, setContext] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = api.integrations.ai.generateStandup.useMutation();

  async function handleGenerate() {
    setState("generating");
    try {
      const res = await generate.mutateAsync({
        body: {
          issues: issues.map((i) => ({
            id: i.id,
            identifier: i.identifier,
            title: i.title,
            status: i.status,
            priority: i.priority,
            createdAt: i.createdAt,
          })),
          context: context.trim() || undefined,
        },
      });
      setMarkdown(
        res.status === 200
          ? res.body.markdown
          : "Failed to generate standup. Please try again.",
      );
    } catch {
      setMarkdown("Failed to generate standup. Please try again.");
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setState("done");
    setTimeout(() => setCopied(false), 2000);
  }

  if (state === "idle") {
    return (
      <Card className="border-foreground/5 bg-muted/20 backdrop-blur-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
        <CardContent className="px-4 py-2 space-y-4">
          <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/80">
            Extra Context
          </label>
          <Textarea
            placeholder="What did you focus on today? Any blockers or meetings?"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            className="mt-2 min-h-20 text-sm bg-background/50 border-foreground/5 focus-visible:ring-primary/20 resize-none transition-all"
          />

          <Button
            onClick={handleGenerate}
            disabled={!isAIEnabled}
            className="w-full shadow-lg shadow-primary/10"
            title={!isAIEnabled ? "Enable AI in Settings first" : undefined}
          >
            <Sparkles className="size-4 mr-2" />
            Generate Daily Standup
          </Button>
        </CardContent>
      </Card>
    );
  }

  // done — collapsed accordion
  return (
    <Accordion type="single" collapsible defaultValue="standup">
      <AccordionItem
        value="standup"
        className="border border-foreground/5 rounded-xl bg-muted/20 backdrop-blur-xl px-4 shadow-sm"
      >
        <AccordionTrigger className="py-3 hover:no-underline">
          <span
            className={
              copied
                ? "flex items-center gap-2 text-sm font-medium text-primary/80"
                : "flex items-center gap-2 text-sm font-medium text-primary/80"
            }
          >
            <Check className="size-4" />
            Standup Generated & Copied
          </span>
        </AccordionTrigger>
        <AccordionContent className="pb-4 space-y-3">
          {generate.isPending ? (
            <div className="h-32 rounded-lg bg-muted/40 animate-pulse relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-foreground/5 to-transparent animate-shimmer" />
            </div>
          ) : (
            <Textarea
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              className="min-h-40 font-mono text-xs leading-relaxed resize-none bg-background/40 border-foreground/5 focus-visible:ring-0"
              spellCheck={false}
            />
          )}
          <Button
            onClick={handleCopy}
            disabled={!isAIEnabled}
            className="w-full"
            title={!isAIEnabled ? "Enable AI in Settings" : undefined}
            variant={copied ? "outline" : "secondary"}
          >
            {copied ? (
              <>
                <Check className="size-4 mr-2" />
                Copied
              </>
            ) : (
              <>
                <Copy className="size-4 mr-2" />
                Copy to Clipboard
              </>
            )}
          </Button>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
