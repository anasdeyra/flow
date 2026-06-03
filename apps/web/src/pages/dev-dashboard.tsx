import { useMemo } from "react";
import { StandupCopilot } from "@/components/dashboard/standup-copilot";
import { ReviewQueue } from "@/components/dashboard/review-queue";
import { ActiveIssuesList } from "@/components/dashboard/active-issues-list";
import { useDashboard } from "@/components/layout/DashboardLayout";
import { useAuth } from "@/contexts/auth-context";
import { StatCard } from "@/components/dashboard/stat-card";
import { GitPullRequest, CircleDot, Clock, Trophy } from "lucide-react";
import { api } from "@/lib/api";

export function DevDashboardPage() {
  const { user } = useAuth();
  const { issues, linearSettings: settings } = useDashboard();
  const { data: mrsResponse } =
    api.integrations.gitlab.getMRsForReview.useQuery(["gitlab-mrs-review"], {});

  const mrs = useMemo(
    () => (mrsResponse?.status === 200 ? mrsResponse.body : []),
    [mrsResponse],
  );

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }, []);

  const stats = useMemo(() => {
    const myIssues = issues.filter(
      (i) => i.assignee && i.assignee.name === user?.name,
    );

    const todoList = settings?.statusMapping?.todo || [
      "todo",
      "unstarted",
      "backlog",
    ];
    const inProgressList = settings?.statusMapping?.inProgress || [
      "progress",
      "review",
      "started",
    ];
    const doneList = settings?.statusMapping?.done || [
      "done",
      "completed",
      "canceled",
    ];

    const matchStatus = (status: string, list: string[]) => {
      const s = status.toLowerCase();
      if (settings?.statusMapping) {
        // If configured, use exact match
        return list.some((item) => item.toLowerCase() === s);
      }
      // Fallback to includes for unconfigured state
      return list.some((item) => s.includes(item.toLowerCase()));
    };

    const active = myIssues.filter((i) =>
      matchStatus(i.status, inProgressList),
    ).length;
    const todo = myIssues.filter((i) => matchStatus(i.status, todoList)).length;
    const completed = myIssues.filter((i) =>
      matchStatus(i.status, doneList),
    ).length;

    return {
      active,
      todo,
      reviews: mrs.length,
      completed,
    };
  }, [issues, mrs, settings, user?.name]);

  return (
    <div className="p-6 h-full animate-in fade-in slide-in-from-bottom-2 duration-700 relative">
      {/* Premium Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] animate-pulse" />
        <div className="absolute top-[20%] -right-[5%] w-[30%] h-[30%] rounded-full bg-blue-500/5 blur-[100px]" />
        <div className="absolute -bottom-[10%] left-[20%] w-[35%] h-[35%] rounded-full bg-emerald-500/5 blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <header className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-sm font-medium text-primary/80 mb-1">
            <span className="flex size-2 rounded-full bg-primary animate-pulse" />
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {greeting},{" "}
            <span className="text-primary">
              {user?.name?.split(" ")[0] || "Developer"}
            </span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Here's what's on your radar today.
          </p>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            label="In Progress"
            value={stats.active}
            icon={<Clock />}
            className="bg-primary/5 border-primary/10"
          />
          <StatCard label="To Do" value={stats.todo} icon={<CircleDot />} />
          <StatCard
            label="Reviews"
            value={stats.reviews}
            icon={<GitPullRequest />}
            className={
              stats.reviews > 0 ? "bg-amber-500/5 border-amber-500/10" : ""
            }
          />
          <StatCard
            label="Completed"
            value={stats.completed}
            icon={<Trophy />}
            subValue="This Week"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,3.2fr)] gap-8 items-start">
          {/* Left column: AI & Reviews */}
          <div className="space-y-6">
            <StandupCopilot />
            <ReviewQueue />
          </div>

          {/* Right column: Main Focus */}
          <div className="bg-muted/5 rounded-3xl p-1 border border-foreground/5">
            <ActiveIssuesList />
          </div>
        </div>
      </div>
    </div>
  );
}
