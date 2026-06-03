import React from "react";
import { cn } from "@/lib/utils";

interface SettingsRowProps {
  icon?: React.ReactNode;
  label: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
  danger?: boolean;
}

export function SettingsRow({
  icon,
  label,
  description,
  children,
  className,
  danger = false,
}: SettingsRowProps) {
  return (
    <div
      className={cn(
        "group flex items-center justify-between gap-4 rounded-xl border border-foreground/5 bg-muted/20 px-5 py-4 transition-colors hover:bg-muted/30",
        danger && "border-destructive/20 hover:border-destructive/30",
        className,
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        {icon && (
          <span
            className={cn(
              "shrink-0 size-8 rounded-lg flex items-center justify-center text-muted-foreground bg-foreground/5",
              danger && "text-destructive bg-destructive/10",
            )}
          >
            {icon}
          </span>
        )}
        <div className="min-w-0">
          <p
            className={cn(
              "text-sm font-medium leading-none",
              danger && "text-destructive",
            )}
          >
            {label}
          </p>
          {description && (
            <p className="mt-1 text-xs text-muted-foreground truncate">
              {description}
            </p>
          )}
        </div>
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}
