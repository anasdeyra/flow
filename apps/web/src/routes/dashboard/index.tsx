import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { LayoutGrid, Inbox } from "lucide-react";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardIndexPage,
});

function DashboardIndexPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      <p className="text-muted-foreground mt-2">
        Welcome to your engineering command center.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-foreground/5 bg-muted/20 p-6 flex flex-col gap-4">
          <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <LayoutGrid className="size-5" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">Integrations</h3>
              <p className="text-sm text-muted-foreground">
                Manage your connections to GitLab, Discord and Linear.
              </p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/dashboard/integrations">Manage</Link>
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-foreground/5 bg-muted/20 p-6 flex flex-col gap-4 group">
          <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Inbox className="size-5" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">My Issues</h3>
              <p className="text-sm text-muted-foreground">
                View all your assigned issues across projects.
              </p>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/dashboard/issues">View All</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
