import { createFileRoute } from "@tanstack/react-router";
import { api } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Inbox,
  AlertCircle,
  Clock,
  CheckCircle2,
  MoreHorizontal,
  ExternalLink,
} from "lucide-react";
import { SOCIAL_PROVIDERS } from "@/lib/constants/providers";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard/issues/")({
  component: IssuesPage,
});

function IssuesPage() {
  const {
    data: issues,
    isLoading,
    error,
  } = api.integrations.getLinearIssues.useQuery(["linear-issues"]);

  const getPriorityIcon = (priority: number) => {
    switch (priority) {
      case 1:
        return <AlertCircle className="size-4 text-red-500" />;
      case 2:
        return <AlertCircle className="size-4 text-orange-500" />;
      case 3:
        return <AlertCircle className="size-4 text-blue-500" />;
      case 4:
        return <AlertCircle className="size-4 text-muted-foreground" />;
      default:
        return <MoreHorizontal className="size-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes("backlog"))
      return "bg-slate-500/10 text-slate-500 border-slate-500/20";
    if (s.includes("todo"))
      return "bg-blue-500/10 text-blue-500 border-blue-500/20";
    if (s.includes("progress"))
      return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    if (s.includes("done") || s.includes("completed"))
      return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
    if (s.includes("canceled"))
      return "bg-rose-500/10 text-rose-500 border-rose-500/20";
    return "bg-muted text-muted-foreground border-foreground/10";
  };

  const LinearIcon = SOCIAL_PROVIDERS.linear.Icon;

  if (error) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[50vh] text-center">
        <div className="size-16 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive mb-4">
          <AlertCircle className="size-8" />
        </div>
        <h2 className="text-2xl font-bold">Failed to load issues</h2>
        <p className="text-muted-foreground mt-2 max-w-md">
          Make sure your Linear account is correctly connected in the
          integrations settings.
        </p>
        <Button variant="outline" className="mt-6" asChild>
          <a href="/dashboard/integrations">Check Integrations</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div className="flex items-center gap-4">
          <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
            <Inbox className="size-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Assigned Issues
            </h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-1.5">
              Synced from <LinearIcon className="size-3" /> Linear
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-lg bg-muted/50 border border-foreground/5 text-xs font-medium flex items-center gap-2">
            <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Sync
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-muted/20 border border-foreground/5 animate-pulse"
            />
          ))
        ) : issues && issues.body.length > 0 ? (
          issues.body.map((issue) => (
            <Card
              key={issue.id}
              className="group border-foreground/5 bg-muted/5 hover:bg-muted/10 transition-all duration-300 overflow-hidden relative"
            >
              <CardContent className="p-5 flex items-center gap-4">
                <div className="flex flex-col items-center gap-1 min-w-[64px]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/50">
                    {issue.identifier.split("-")[0]}
                  </span>
                  <span className="text-lg font-black tracking-tighter leading-none">
                    {issue.identifier.split("-")[1]}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-lg truncate group-hover:text-primary transition-colors">
                    {issue.title}
                  </h3>
                  <div className="flex items-center gap-3 mt-1.5">
                    <Badge
                      variant="outline"
                      className={getStatusColor(issue.status)}
                    >
                      {issue.status}
                    </Badge>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      {getPriorityIcon(issue.priority)}
                      Priority {issue.priority}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="size-3" />
                      {new Date(issue.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  asChild
                >
                  <a
                    href={`https://linear.app/issue/${issue.identifier}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink className="size-4" />
                  </a>
                </Button>
              </CardContent>

              {/* Subtle Linear Accent */}
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary/20 group-hover:bg-primary transition-colors" />
            </Card>
          ))
        ) : (
          <div className="p-20 rounded-3xl border border-dashed border-foreground/10 bg-muted/5 text-center">
            <CheckCircle2 className="size-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold">All clear!</h3>
            <p className="text-muted-foreground mt-2">
              You don't have any issues assigned to you on Linear right now.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
