import { createFileRoute, Link } from "@tanstack/react-router";
import { SocialAuthButton } from "@/components/auth/social-auth-button";
import { api } from "@/lib/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, LayoutGrid } from "lucide-react";

export const Route = createFileRoute("/dashboard/integrations/")({
  component: IntegrationsPage,
});

function IntegrationsPage() {
  const { data: me, isLoading } = api.auth.getMe.useQuery(["me"]);

  const integrations = [
    {
      id: "gitlab",
      name: "GitLab",
      description: "Primary authentication and source code integration.",
      provider: "gitlab" as const,
      required: true,
    },
    {
      id: "discord",
      name: "Discord",
      description: "Receive notifications and coordinate with your team.",
      provider: "discord" as const,
    },
    {
      id: "linear",
      name: "Linear",
      description: "Sync issues and track progress across projects.",
      provider: "linear" as const,
    },
  ];

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[50vh]">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="size-12 rounded-full bg-muted" />
          <div className="h-4 w-32 bg-muted rounded" />
        </div>
      </div>
    );
  }

  const linkedAccounts = me?.body?.accounts || [];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
          <LayoutGrid className="size-5" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Integrations</h1>
          <p className="text-muted-foreground mt-1">
            Connect Flow with your existing engineering stack.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {integrations.map((integration) => {
          const isLinked =
            linkedAccounts.includes(integration.id) || integration.required;

          return (
            <Card
              key={integration.id}
              className="relative overflow-hidden group border-foreground/5 bg-muted/10 hover:bg-muted/20 transition-all duration-300"
            >
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="size-12 rounded-xl bg-background border border-foreground/5 flex items-center justify-center shadow-xs">
                    <SocialAuthButton
                      provider={integration.provider}
                      showIcon={true}
                      variant="ghost"
                      size="icon"
                      className="pointer-events-none"
                    >
                      <span className="sr-only">{integration.name}</span>
                    </SocialAuthButton>
                  </div>
                  {isLinked ? (
                    <Badge
                      variant="secondary"
                      className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 gap-1"
                    >
                      <CheckCircle2 className="size-3" />
                      Connected
                    </Badge>
                  ) : (
                    <Badge
                      variant="secondary"
                      className="text-muted-foreground border-foreground/10 gap-1"
                    >
                      <Circle className="size-3" />
                      Disconnected
                    </Badge>
                  )}
                </div>
                <CardTitle>{integration.name}</CardTitle>
                <CardDescription className="min-h-[3rem]">
                  {integration.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLinked ? (
                  <Button variant="outline" className="w-full" asChild>
                    <Link to={`/dashboard/integrations/${integration.id}`}>
                      Configure
                    </Link>
                  </Button>
                ) : (
                  <SocialAuthButton
                    provider={integration.provider}
                    className="w-full"
                    variant="outline"
                  >
                    Connect {integration.name}
                  </SocialAuthButton>
                )}
              </CardContent>

              {/* Decorative background element */}
              <div className="absolute -right-4 -bottom-4 size-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
            </Card>
          );
        })}
      </div>

      <div className="mt-12 p-6 rounded-2xl border border-dashed border-foreground/10 bg-muted/5">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
          Upcoming Integrations
        </h3>
        <div className="flex flex-wrap gap-4 opacity-50 grayscale">
          {["GitHub", "Slack", "Jira", "Notion"].map((item) => (
            <div
              key={item}
              className="px-4 py-2 rounded-lg bg-background border border-foreground/5 text-sm font-medium"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
