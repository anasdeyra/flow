"use client";

import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartData = [
  { month: "January", resolved: 186, ongoing: 80 },
  { month: "February", resolved: 305, ongoing: 200 },
  { month: "March", resolved: 237, ongoing: 120 },
  { month: "April", resolved: 73, ongoing: 190 },
  { month: "May", resolved: 209, ongoing: 130 },
  { month: "June", resolved: 214, ongoing: 140 },
];

const chartConfig = {
  resolved: {
    label: "Resolved Issues",
    color: "var(--chart-1)",
  },
  ongoing: {
    label: "Ongoing Work",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

export function ProjectChart() {
  return (
    <Card className="border-foreground/5 bg-muted/20 backdrop-blur-sm overflow-hidden group h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl">Team Velocity</CardTitle>
        <CardDescription className="text-base">
          Tracking engineering output and active work cycles.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={chartConfig}
          className="aspect-[4/3] w-full max-h-[400px]"
        >
          <AreaChart
            accessibilityLayer
            data={chartData}
            margin={{
              left: 0,
              right: 0,
              top: 20,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient id="fillResolved" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-resolved)"
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-resolved)"
                  stopOpacity={0}
                />
              </linearGradient>
              <linearGradient id="fillOngoing" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-ongoing)"
                  stopOpacity={0.1}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-ongoing)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              strokeDasharray="3 3"
              stroke="currentColor"
              className="text-foreground/[0.03]"
            />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={12}
              tickFormatter={(value) => value.slice(0, 3)}
              className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/40"
            />
            <ChartTooltip
              cursor={{
                stroke: "var(--chart-1)",
                strokeWidth: 1,
                strokeDasharray: "4 4",
              }}
              content={
                <ChartTooltipContent
                  indicator="line"
                  className="bg-background/80 backdrop-blur-xl border-foreground/10 rounded-xl shadow-2xl"
                />
              }
            />
            <Area
              dataKey="ongoing"
              type="monotone"
              fill="url(#fillOngoing)"
              stroke="var(--color-ongoing)"
              strokeWidth={2}
              stackId="a"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Area
              dataKey="resolved"
              type="monotone"
              fill="url(#fillResolved)"
              stroke="var(--color-resolved)"
              strokeWidth={2}
              stackId="a"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
