import {
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";

interface NavItemProps {
  icon: LucideIcon;
  label: string;
  isSidebarOpen: boolean;
  href: string;
}

function NavItem({ icon: Icon, label, isSidebarOpen, href }: NavItemProps) {
  return (
    <Link
      to={href}
      activeProps={{
        className:
          "bg-primary/10 text-primary shadow-[0_0_15px_rgba(var(--primary),0.1)]",
      }}
      inactiveProps={{
        className:
          "text-muted-foreground hover:bg-foreground/5 hover:text-foreground",
      }}
      className={cn(
        "flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300 group relative",
      )}
    >
      {({ isActive }) => (
        <>
          <span
            className={cn(
              "shrink-0 transition-colors duration-300",
              isActive
                ? "text-primary"
                : "text-muted-foreground group-hover:text-primary",
            )}
          >
            <Icon className="size-5" />
          </span>
          {isSidebarOpen && <span className="truncate flex-1">{label}</span>}
          {isActive && isSidebarOpen && (
            <div className="absolute left-0 w-1 h-5 bg-primary rounded-r-full" />
          )}
        </>
      )}
    </Link>
  );
}

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  navItems: {
    icon: LucideIcon;
    label: string;
    href: string;
  }[];
}

export function Sidebar({ isOpen, setIsOpen, navItems }: SidebarProps) {
  return (
    <aside
      className={cn(
        "relative flex flex-col border-r border-foreground/5 bg-muted/20 backdrop-blur-3xl transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] shrink-0 z-40",
        isOpen ? "w-64" : "w-[76px]",
      )}
    >
      <div className="flex h-16 items-center justify-between px-6">
        {isOpen && (
          <div className="flex items-center gap-2.5 group cursor-default">
            <img
              src="/favicon.svg"
              alt="flow"
              className="size-8 rounded-xl shadow-lg transition-transform group-hover:scale-105"
            />
            <span className="text-xl font-bold tracking-tight bg-linear-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
              flow
            </span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "hover:bg-foreground/5 rounded-xl transition-all",
            !isOpen && "mx-auto",
          )}
        >
          {isOpen ? (
            <PanelLeftClose className="size-5 text-muted-foreground" />
          ) : (
            <PanelLeftOpen className="size-5 text-muted-foreground" />
          )}
        </Button>
      </div>

      <nav className="flex-1 space-y-1.5 px-3 py-6">
        {navItems.map((item) => (
          <NavItem
            key={item.label}
            icon={item.icon}
            label={item.label}
            isSidebarOpen={isOpen}
            href={item.href}
          />
        ))}
      </nav>

      <div className="p-3 border-t border-foreground/5 bg-foreground/[0.02]">
        <NavItem
          icon={Settings}
          label="Settings"
          isSidebarOpen={isOpen}
          href="/app/settings"
        />
        {isOpen && (
          <div className="mt-4 px-3 py-3 rounded-xl bg-foreground/[0.03] border border-foreground/5">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                Current Plan
              </span>
              <Badge
                variant="outline"
                className="text-[9px] h-4 px-1 bg-primary/10 text-primary border-primary/20"
              >
                PRO
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Unlimited AI automations enabled.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
