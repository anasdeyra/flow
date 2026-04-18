import { Link } from "react-router";
import { Kanban, ArrowLeft } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { AuthShowcase } from "./auth-showcase";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  description: string;
}

export function AuthLayout({ children, title, description }: AuthLayoutProps) {
  return (
    <div className="relative min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-background data-[theme=light]:bg-[#fafafa] overflow-hidden selection:bg-primary/30 transition-colors duration-500">
      {/* Global Unified Background (Spans both columns) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Adaptive Mesh Blobs */}
        <div className="absolute top-[-10%] left-[-5%] h-[70%] w-[50%] rounded-full bg-primary/20 dark:bg-primary/10 blur-[130px] animate-blob" />
        <div className="absolute top-[20%] right-[-10%] h-[50%] w-[40%] rounded-full bg-primary/10 dark:bg-primary/5 blur-[100px] animate-blob animation-delay-2000" />
        <div className="absolute bottom-[-10%] left-[20%] h-[60%] w-[45%] rounded-full bg-primary/15 dark:bg-primary/10 blur-[120px] animate-blob animation-delay-4000" />

        {/* Soft Split Transition (No hard border) */}
        <div className="hidden lg:block absolute inset-y-0 left-0 w-[55%] bg-black/5 dark:bg-black/40 z-[1] transition-colors duration-500" />
        <div className="hidden lg:block absolute inset-y-0 left-[55%] w-px bg-gradient-to-b from-transparent via-foreground/5 dark:via-white/5 to-transparent z-[2]" />
      </div>

      {/* Visual Grain Overlay (Truly Global) */}
      <div className="pointer-events-none fixed inset-0 z-50 opacity-[0.03] dark:opacity-[0.04] mix-blend-overlay">
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <filter id="noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.65"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>
      </div>

      {/* Left Panel: Product Showcase */}
      <div className="relative z-10">
        <AuthShowcase />
      </div>

      {/* Right Panel: Auth Actions */}
      <div className="relative z-10 flex flex-col items-center justify-center p-6 md:p-12 lg:p-16 overflow-y-auto min-h-screen">
        <div className="w-full max-w-[440px] flex flex-col space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          {/* Compact Actions Bar */}
          <div className="flex items-center justify-between w-full px-2 animate-in fade-in duration-1000 delay-300">
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="rounded-full gap-2 transition-all hover:gap-3 text-muted-foreground hover:text-foreground"
            >
              <Link to="/">
                <ArrowLeft className="size-4" />
                Back
              </Link>
            </Button>
            <ModeToggle />
          </div>

          {/* Branding for Mobile/Tablet */}
          <div className="flex lg:hidden flex-col items-center text-center space-y-2 mb-4 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-150">
            <Link to="/" className="group flex flex-col items-center gap-2">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary mb-2 shadow-2xl shadow-primary/40 transition-all group-hover:scale-105 group-hover:rotate-3 active:scale-95">
                <Kanban className="size-7 text-primary-foreground" />
              </div>
            </Link>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">
              {title}
            </h1>
            <p className="text-muted-foreground text-sm max-w-[320px]">
              {description}
            </p>
          </div>

          {/* Header for Desktop */}
          <div className="hidden lg:block space-y-2 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-150">
            <h1 className="text-4xl font-bold tracking-[ -0.02em] bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
              {title}
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {description}
            </p>
          </div>

          <div className="bg-muted/30 dark:bg-muted/40 p-8 rounded-[2.5rem] border border-black/5 dark:border-white/5 backdrop-blur-3xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.05)] dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] relative overflow-hidden group/card animate-in fade-in zoom-in-95 duration-1000 delay-300 transition-colors">
            {/* Subtle Border Glow */}
            <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-700" />

            <div className="relative z-10">{children}</div>
          </div>

          <div className="text-center animate-in fade-in duration-1000 delay-500">
            <p className="text-[11px] text-muted-foreground/50 px-8 leading-relaxed">
              By continuing, you agree to Flow's{" "}
              <a
                href="#"
                className="underline underline-offset-4 hover:text-primary transition-colors"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href="#"
                className="underline underline-offset-4 hover:text-primary transition-colors"
              >
                Privacy Policy
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
