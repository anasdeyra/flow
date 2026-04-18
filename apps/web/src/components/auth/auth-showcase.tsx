import { Kanban, Zap, Users, BarChart3, CheckCircle2 } from "lucide-react";

export function AuthShowcase() {
  return (
    <div className="relative hidden lg:flex h-full w-full flex-col items-start justify-between p-12 overflow-hidden bg-transparent">
      {/* Content Container */}
      <div className="relative z-10 w-full max-w-xl flex flex-col space-y-12">
        <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left-8 duration-700">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 dark:bg-white/10 backdrop-blur-md border border-black/5 dark:border-white/10">
            <Kanban className="size-5 text-primary dark:text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground dark:text-white">
            Flow Platform
          </span>
        </div>

        <div className="space-y-6 animate-in fade-in slide-in-from-left-12 duration-1000 delay-150">
          <h2 className="text-5xl font-bold leading-[1.1] tracking-tight text-foreground dark:text-white">
            Streamline your <br />
            <span className="text-primary/80">development flow.</span>
          </h2>
          <p className="text-lg text-muted-foreground dark:text-white/50 max-w-md leading-relaxed">
            The minimal project management platform designed for
            high-performance teams. Ship faster with less friction.
          </p>
        </div>

        {/* Feature Grid / Bento Preview */}
        <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
          <div className="group rounded-3xl border border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.03] p-6 backdrop-blur-sm transition-all hover:bg-black/[0.04] dark:hover:bg-white/[0.05] hover:border-black/10 dark:hover:border-white/10">
            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary/20 text-primary">
              <Zap className="size-5" />
            </div>
            <h3 className="mb-2 font-semibold text-foreground dark:text-white">
              Fast Performance
            </h3>
            <p className="text-sm text-muted-foreground dark:text-white/40 leading-snug">
              Built with speed as a core feature. Zero lag transitions.
            </p>
          </div>
          <div className="group rounded-3xl border border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.03] p-6 backdrop-blur-sm transition-all hover:bg-black/[0.04] dark:hover:bg-white/[0.05] hover:border-black/10 dark:hover:border-white/10">
            <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary/20 text-primary">
              <Users className="size-5" />
            </div>
            <h3 className="mb-2 font-semibold text-foreground dark:text-white">
              Team Support
            </h3>
            <p className="text-sm text-muted-foreground dark:text-white/40 leading-snug">
              Collaborate in real-time with full history and context.
            </p>
          </div>
          <div className="group col-span-2 rounded-3xl border border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.03] p-6 backdrop-blur-sm transition-all hover:bg-black/[0.04] dark:hover:bg-white/[0.05] hover:border-black/10 dark:hover:border-white/10 flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="font-semibold flex items-center gap-2 text-foreground dark:text-white">
                <CheckCircle2 className="size-4 text-primary" />
                Trusted by 1,200+ teams
              </h3>
              <p className="text-sm text-muted-foreground dark:text-white/40">
                Join the world's most productive engineering teams.
              </p>
            </div>
            <div className="flex -space-x-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="size-8 rounded-full border-2 border-background bg-black/5 dark:bg-white/10 backdrop-blur-sm overflow-hidden flex items-center justify-center"
                >
                  <span className="text-[10px] font-bold text-muted-foreground dark:text-white/60">
                    {i}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="relative z-10 w-full flex items-center justify-between text-xs text-muted-foreground/50 dark:text-white/30 font-medium animate-in fade-in duration-1000 delay-500">
        <div className="flex items-center gap-2">
          <BarChart3 className="size-3" />
          <span>Next-Gen Analytics v2.4</span>
        </div>
        <span>© 2026 Flow Platform Inc.</span>
      </div>
    </div>
  );
}
