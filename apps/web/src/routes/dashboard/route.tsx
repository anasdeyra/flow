import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";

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
  component: DashboardLayout,
});

function DashboardLayout() {
  return (
    <div className="min-h-screen bg-background">
      <Outlet />
    </div>
  );
}
