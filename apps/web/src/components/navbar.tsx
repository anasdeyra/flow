import { Link } from "@tanstack/react-router";
import { ModeToggle } from "@/components/mode-toggle";
import { LogOut } from "lucide-react";
import { SocialAuthButton } from "./auth/social-auth-button";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "./ui/button";

export function Navbar() {
  const { isAuthenticated, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-foreground/5 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 hover:opacity-90 transition-opacity"
        >
          <img
            src="/favicon.svg"
            alt="flow"
            className="size-9 rounded-lg shadow-sm"
          />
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
          {isAuthenticated && (
            <Link
              to="/app/dashboard"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Dashboard
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          <ModeToggle />
          {isAuthenticated ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="rounded-full px-4 h-9 font-medium text-muted-foreground hover:text-foreground"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          ) : (
            <SocialAuthButton
              provider="gitlab"
              variant="default"
              size="sm"
              className="hidden sm:flex rounded-full px-5 h-9 font-medium"
            >
              Get Started
            </SocialAuthButton>
          )}
        </div>
      </div>
    </nav>
  );
}
