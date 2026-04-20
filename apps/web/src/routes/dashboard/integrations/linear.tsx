import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChevronLeft,
  Boxes,
  Hash,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/dashboard/integrations/linear")({
  component: LinearConfigPage,
});

function LinearConfigPage() {
  const {
    data: teams,
    isLoading,
    error,
    refetch,
    isFetching,
  } = api.integrations.getLinearTeams.useQuery(["linear-teams"]);

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[50vh]">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="size-12 rounded-full bg-muted" />
          <div className="h-4 w-48 bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold text-destructive">
          Failed to load Linear teams
        </h2>
        <p className="text-muted-foreground mt-2">
          {(error as any)?.body?.message ||
            "Please make sure your account is correctly linked."}
        </p>
        <Button className="mt-4" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="rounded-full">
            <Link to="/dashboard/integrations">
              <ChevronLeft className="size-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold tracking-tight">
                Linear Configuration
              </h1>
              <Badge
                variant="outline"
                className="bg-primary/5 text-primary border-primary/10"
              >
                {" "}
                Beta{" "}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1">
              Currently connected to{" "}
              <span className="font-medium text-foreground">
                {teams?.body?.[0]?.organizationName || "your workspace"}
              </span>
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="gap-2"
        >
          <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="grid gap-6">
        <div>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Boxes className="size-5 text-primary" />
            Available Teams
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {teams?.body?.map((team) => (
              <Card
                key={team.id}
                className="group border-foreground/5 bg-muted/10 hover:bg-muted/20 transition-all"
              >
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div className="size-10 rounded-lg bg-background border border-foreground/5 flex items-center justify-center font-bold text-primary shadow-sm">
                      {team.key}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      asChild
                    >
                      <a
                        href={`https://linear.app/team/${team.key}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    </Button>
                  </div>
                  <CardTitle className="mt-4">{team.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5 mt-1">
                    <Hash className="size-3" />
                    Team Key: {team.key}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mt-2 pt-4 border-t border-foreground/5">
                    <span className="text-xs text-muted-foreground italic">
                      Workspaces integration active
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="h-8 text-xs"
                    >
                      Set as Default
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
