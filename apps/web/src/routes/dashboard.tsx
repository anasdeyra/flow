import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: ({ context: _context }) => {
    // Note: context logic for auth will be added in main.tsx or via a hook check
    const token = localStorage.getItem("flow_auth_token");
    if (!token) {
      throw redirect({
        to: "/",
      });
    }
  },
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Welcome to your engineering command center.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-foreground/5 bg-muted/20 p-6 flex flex-col gap-4">
            <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <div className="size-5 bg-primary rounded-sm" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Integrations</h3>
              <p className="text-sm text-muted-foreground">
                Manage your connections to GitLab, Discord and Linear.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
