import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Kanban, GitMerge, Layout, Zap, Shield } from "lucide-react";
import { SiGithub } from "react-icons/si";

const features = [
  {
    title: "Agile Kanban",
    description:
      "Visualize your workflow with fast, responsive boards designed for focus and speed.",
    icon: <Kanban className="size-6" />,
  },
  {
    title: "Native Integration",
    description:
      "Automatic mapping between your issues, branches, and pull requests without effort.",
    icon: <SiGithub className="size-6" />,
  },
  {
    title: "Code-First Delivery",
    description:
      "Built-in delivery pipeline that gets your code from local to production seamlessly.",
    icon: <GitMerge className="size-6" />,
  },
  {
    title: "Intuitive Interface",
    description:
      "A clean, minimal workspace that stays out of your way and lets you focus on code.",
    icon: <Layout className="size-6" />,
  },
  {
    title: "Real-time Sync",
    description:
      "Instant updates across your team. No more manual refreshes or stale state.",
    icon: <Zap className="size-6" />,
  },
  {
    title: "Enterprise Security",
    description:
      "Bank-grade security and permissions to keep your code and data private.",
    icon: <Shield className="size-6" />,
  },
];

export function Features() {
  return (
    <section id="features" className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-16 max-w-2xl">
          <h2 className="text-base font-semibold text-primary">Features</h2>
          <p className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything you need to build better software.
          </p>
          <p className="mt-6 text-lg text-muted-foreground">
            Flow combines the best parts of project management and CI/CD into a
            single, cohesive platform.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <Card
              key={i}
              className="group relative overflow-hidden border-foreground/5 bg-muted/20 transition-all hover:border-foreground/10 hover:bg-muted/30"
            >
              <CardHeader>
                <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-background border border-foreground/5 text-primary shadow-sm group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardHeader>
              {/* Subtle hover glow */}
              <div className="absolute inset-0 -z-10 bg-[radial-gradient(400px_at_50%_50%,rgba(var(--primary),0.05),transparent)] opacity-0 group-hover:opacity-100 transition-opacity" />
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
