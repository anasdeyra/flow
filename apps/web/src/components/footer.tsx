import { Kanban } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-foreground/5 py-12 px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
              <Kanban className="size-4 text-primary-foreground" />
            </div>
            <span className="text-base font-bold tracking-tight text-foreground">
              flow
            </span>
          </div>

          <div className="flex gap-8 text-sm font-medium text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">
              Twitter
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              GitHub
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              Discord
            </a>
          </div>

          <p className="text-xs text-muted-foreground">
            &copy; 2026 Flow Technologies Inc. Dedicated to developers.
          </p>
        </div>
      </div>
    </footer>
  );
}
