import { Link } from "@tanstack/react-router";
import { ModeToggle } from "@/components/mode-toggle";
import { Kanban } from "lucide-react";
import { SocialAuthButton } from "./auth/social-auth-button";

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-foreground/5 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 hover:opacity-90 transition-opacity"
        >
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary">
            <Kanban className="size-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold tracking-[-0.03em] bg-linear-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
            flow
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <a
            href="#features"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Features
          </a>
          <a
            href="#analytics"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Analytics
          </a>
          <a
            href="#documentation"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Docs
          </a>
        </div>

        <div className="flex items-center gap-3">
          <ModeToggle />
          <SocialAuthButton
            provider="gitlab"
            variant="default"
            size="sm"
            className="hidden sm:flex rounded-full px-5 h-9 font-medium"
          >
            Get Started
          </SocialAuthButton>
        </div>
      </div>
    </nav>
  );
}
