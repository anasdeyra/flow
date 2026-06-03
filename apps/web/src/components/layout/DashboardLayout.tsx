import React, { useState } from "react";
import {
  LayoutDashboard,
  BrainCircuit,
  Users,
} from "lucide-react";
import { Outlet, useLocation } from "@tanstack/react-router";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Sidebar } from "./sidebar";
import { AICommandLab } from "@/components/dashboard/ai-command-lab";
import { api } from "@/lib/api";
import { contract } from "@flow/contract";
import { z } from "zod";

type LinearIssues = z.infer<
  (typeof contract.integrations.linear.getIssues.responses)[200]
>;

interface DashboardContextType {
  issues: LinearIssues;
  issuesLoading: boolean;
  linearSettings: any;
  isAIEnabled: boolean;
  isLabFloating: boolean;
  setIsLabFloating: (floating: boolean) => void;
}

const DashboardContext = React.createContext<DashboardContextType | undefined>(
  undefined,
);

export function useDashboard() {
  const context = React.useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within DashboardLayout");
  }
  return context;
}

const NAV_ITEMS: {
  icon: any;
  label: string;
  href: string;
  aiRequired?: boolean;
  roles?: string[];
}[] = [
  { icon: LayoutDashboard, label: "Overview", href: "/app/dashboard" },
  {
    icon: BrainCircuit,
    label: "AI Automation",
    href: "/app/ai-automation",
    aiRequired: true,
  },
  { icon: Users, label: "Team", href: "/app/team" },
];

export function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLabFloating, setIsLabFloating] = useState(false);
  const location = useLocation();
  const { data: userResponse } = api.auth.getMe.useQuery(["me"]);
  const user = userResponse?.status === 200 ? userResponse.body : null;

  const filteredNavItems = NAV_ITEMS.filter((item) => {
    if (item.roles && user?.role && !item.roles.includes(user.role)) {
      return false;
    }
    return true;
  });

  const { data: aiStatusResponse } = api.integrations.ai.getStatus.useQuery(
    ["ai-status"],
    {},
  );

  const isAIEnabled = aiStatusResponse?.body?.enabled ?? false;

  const { data: issuesResponse, isLoading: issuesLoading } =
    api.integrations.linear.getIssues.useQuery(
      ["linear-issues"],
      {},
      {
        queryKey: ["linear-issues"],
        refetchInterval: 30000,
        enabled: location.pathname !== "/app/onboarding",
      },
    );

  const { data: linearSettingsResponse } =
    api.integrations.linear.getSettings.useQuery(
      ["linear-settings"],
      {},
      {
        queryKey: ["linear-settings"],
        enabled: location.pathname !== "/app/onboarding",
      },
    );

  const issues = issuesResponse?.body ?? [];
  const linearSettings = linearSettingsResponse?.body ?? null;

  if (location.pathname === "/app/onboarding") {
    return <Outlet />;
  }

  const visibleNavItems = filteredNavItems.filter(
    (item) => !item.aiRequired || isAIEnabled,
  );

  return (
    <div className="flex h-screen bg-background overflow-hidden selection:bg-primary/10 selection:text-primary">
      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        navItems={visibleNavItems}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative min-w-0">
        <DashboardHeader />

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar relative">
          <DashboardContext.Provider
            value={{
              issues,
              issuesLoading,
              linearSettings,
              isAIEnabled,
              isLabFloating,
              setIsLabFloating,
            }}
          >
            <Outlet />
          </DashboardContext.Provider>
        </div>

        {isLabFloating && isAIEnabled && (
          <AICommandLab
            issues={issues}
            isFloating={true}
            onToggleFloat={() => setIsLabFloating(false)}
          />
        )}
      </main>
    </div>
  );
}


