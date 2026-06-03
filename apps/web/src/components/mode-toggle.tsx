import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";

export function ModeToggle() {
  return (
    <AnimatedThemeToggler
      className="size-9 flex items-center justify-center rounded-xl border border-foreground/5 transition-colors hover:bg-muted/50"
      title="Toggle theme"
      duration={1500}
    />
  );
}
