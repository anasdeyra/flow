import { useAuth } from "@/contexts/auth-context";
import { DevDashboardPage } from "./dev-dashboard";
import { ManagerDashboardPage } from "./manager-dashboard";

export function DashboardPage() {
  const { user } = useAuth();

  // If role is manager, show manager dashboard
  if (user?.role === "manager") {
    return <ManagerDashboardPage />;
  }

  // Default to developer dashboard for "dev" or unknown roles
  return <DevDashboardPage />;
}
