"use client";

import { Ellipsis } from "lucide-react";
import { CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

export interface AuditTrendPoint {
  index: number;
  label: string;
  issueCount: number;
  totalEvents: number;
}

const chartConfig = {
  totalEvents: {
    color: "var(--chart-3)",
    label: "Audit events",
  },
  issueCount: {
    color: "var(--muted-foreground)",
    label: "Damaged / Missing",
  },
} satisfies ChartConfig;

export function TrafficQuality({ series }: { series: AuditTrendPoint[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-normal">Audit Activity Log</CardTitle>
        <CardAction>
          <Ellipsis className="size-4" />
        </CardAction>
      </CardHeader>

      <CardContent>
        {series.length === 0 ? (
          <div className="text-muted-foreground flex h-68 items-center justify-center text-sm">
            No audit log entries yet.
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-68 w-full">
            <ComposedChart data={series} margin={{ bottom: 0, left: 0, right: 0, top: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={12} />
              <YAxis axisLine={false} allowDecimals={false} tickLine={false} tickMargin={10} width={34} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent className="w-44" />} />
              <Line
                dataKey="issueCount"
                dot={false}
                stroke="var(--color-issueCount)"
                strokeOpacity={0.75}
                strokeDasharray="4 4"
                strokeWidth={1.75}
                type="linear"
              />
              <Line
                dataKey="totalEvents"
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
                stroke="var(--color-totalEvents)"
                strokeWidth={2.5}
                type="linear"
              />
            </ComposedChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
