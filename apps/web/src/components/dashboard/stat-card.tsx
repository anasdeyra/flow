import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import React from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  icon?: React.ReactElement;
  trend?: "up" | "down" | "neutral";
  className?: string;
  lowerIsBetter?: boolean;
}

export function StatCard({
  label,
  value,
  subValue,
  icon,
  trend,
  className,
  lowerIsBetter,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "border-foreground/5 bg-muted/20 backdrop-blur-sm hover:border-primary/20 transition-colors group",
        className,
      )}
    >
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          {icon && (
            <div className="text-muted-foreground/50 group-hover:text-primary transition-colors">
              {React.cloneElement(icon, {
                className: "size-4",
              } as React.HTMLAttributes<HTMLElement>)}
            </div>
          )}
        </div>
        <div className="flex items-end justify-between">
          <h3 className="text-2xl font-bold tracking-tight mb-1 group-hover:text-primary transition-colors">
            {value}
          </h3>
          {trend === "up" && (
            <span
              className={cn(
                "text-xs font-medium mb-1.5 flex items-center",
                lowerIsBetter ? "text-destructive" : "text-emerald-500",
              )}
            >
              ↑
            </span>
          )}
          {trend === "down" && (
            <span
              className={cn(
                "text-xs font-medium mb-1.5 flex items-center",
                lowerIsBetter ? "text-emerald-500" : "text-destructive",
              )}
            >
              ↓
            </span>
          )}
        </div>
        {subValue && (
          <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground/60">
            {subValue}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
