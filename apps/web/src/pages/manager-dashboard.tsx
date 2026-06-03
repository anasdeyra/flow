import {
  BarChart3,
  Users,
  Zap,
  Shield,
  Rocket,
  ArrowRight,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";

export function ManagerDashboardPage() {
  return (
    <div className="p-6 h-full animate-in fade-in slide-in-from-bottom-2 duration-700 relative">
      {/* Premium Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px] animate-pulse" />
        <div className="absolute top-[20%] -right-[5%] w-[30%] h-[30%] rounded-full bg-purple-500/5 blur-[100px]" />
        <div className="absolute -bottom-[10%] left-[20%] w-[35%] h-[35%] rounded-full bg-blue-500/5 blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <header className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-sm font-medium text-primary/80 mb-1">
            <Shield className="size-4" />
            Executive Oversight
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Manager <span className="text-primary">Dashboard</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            High-level insights and team performance metrics.
          </p>
        </header>

        {/* Placeholder Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            label="Team Velocity"
            value="124"
            icon={<Zap className="text-amber-500" />}
            subValue="Points / Sprint"
          />
          <StatCard
            label="Throughput"
            value="86%"
            icon={<BarChart3 className="text-blue-500" />}
            subValue="Efficiency"
          />
          <StatCard
            label="Active Devs"
            value="8"
            icon={<Users className="text-emerald-500" />}
            subValue="Allocated"
          />
          <StatCard
            label="Delivery Rate"
            value="92%"
            icon={<Rocket className="text-purple-500" />}
            subValue="On track"
          />
        </div>

        {/* Coming Soon Content */}
        <div className="relative group">
          <div className="absolute -inset-1 bg-linear-to-r from-primary/20 via-purple-500/20 to-blue-500/20 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative bg-muted/20 backdrop-blur-xl border border-foreground/5 rounded-3xl p-12 flex flex-col items-center text-center space-y-6">
            <div className="size-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-2">
              <BarChart3 className="size-10 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold">
                Strategic Insights Coming Soon
              </h2>
              <p className="text-muted-foreground max-w-md">
                We're building an advanced analytics suite for engineering
                managers. Get ready for resource allocation heatmaps, sprint
                forecasting, and team health metrics.
              </p>
            </div>
            <div className="flex gap-4">
              <Button className="rounded-full px-8">Join Beta Waitlist</Button>
              <Button variant="ghost" className="rounded-full group/btn">
                View Roadmap
                <ArrowRight className="ml-2 size-4 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
        </div>

        {/* Feature Teasers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Sprint Analytics",
              desc: "Real-time tracking of team progress and velocity.",
            },
            {
              title: "Resource Planning",
              desc: "Identify bottlenecks and optimize team allocation.",
            },
            {
              title: "Quality Metrics",
              desc: "Monitor code coverage, PR cycle time, and bug density.",
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="p-6 rounded-2xl bg-muted/10 border border-foreground/5 space-y-2"
            >
              <h3 className="font-semibold">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
