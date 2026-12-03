"use client";

import { Ellipsis } from "lucide-react";
import { Bar, BarChart, type BarShapeProps, XAxis, YAxis } from "recharts";

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

export interface SiteItem {
  code: string;
  site: string;
  count: number;
}

const chartConfig = {
  items: {
    color: "var(--chart-3)",
    label: "Tools On Site",
  },
} satisfies ChartConfig;

function CheckoutBarShape(props: BarShapeProps) {
  const { height, payload, width, x, y } = props;
  const barPayload = payload as SiteItem | undefined;
  const barHeightValue = Number(height);
  const barWidthValue = Number(width);
  const xValue = Number(x);
  const yValue = Number(y);
  const items = barPayload?.count ?? 0;
  const fill = "var(--color-items)";
  const fillOpacity = items >= 10 ? 0.95 : 0.45;
  const baselineFill = items === 0 ? "var(--destructive)" : fill;
  const baselineOpacity = items === 0 ? 1 : fillOpacity;
  const baselineY = yValue + barHeightValue - 2;
  const barGap = 4;
  const barHeight = Math.max(0, barHeightValue - barGap);

  return (
    <g>
      <rect
        x={xValue}
        y={baselineY}
        width={barWidthValue}
        height={2}
        rx={1}
        fill={baselineFill}
        fillOpacity={baselineOpacity}
      />
      {items > 0 && barHeight > 0 ? (
        <rect
          x={xValue}
          y={yValue}
          width={barWidthValue}
          height={barHeight}
          rx={2}
          fill={fill}
          fillOpacity={fillOpacity}
        />
      ) : null}
    </g>
  );
}

export function RealtimeVisitors({
  onOutstationUnits,
  activeTrips,
  sites,
}: {
  onOutstationUnits: number;
  activeTrips: number;
  sites: SiteItem[];
}) {
  const paddedSites = Array.from({ length: 4 }, (_, i) => sites[i] ?? { code: "-", site: "No active site", count: 0 });
  const maxVal = Math.max(10, ...paddedSites.map((s) => s.count));

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-normal">Active Outstation Kits</CardTitle>
        <CardAction>
          <Ellipsis className="size-4" />
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div className="flex items-end justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl leading-none tracking-tight tabular-nums">{onOutstationUnits}</span>
            <span className="text-muted-foreground text-sm">tools on site</span>
          </div>
          <div className="text-muted-foreground flex items-center gap-2 text-sm">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-green-500 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-green-500" />
            </span>
            <span>{activeTrips} active</span>
          </div>
        </div>
        <ChartContainer config={chartConfig} className="h-36 w-full">
          <BarChart data={paddedSites} margin={{ bottom: 0, left: 0, right: 0, top: 0 }} barCategoryGap={12}>
            <XAxis dataKey="code" hide />
            <YAxis hide domain={[0, maxVal + 2]} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
            <Bar dataKey="count" fill="var(--color-items)" shape={CheckoutBarShape} />
          </BarChart>
        </ChartContainer>
        <div className="grid grid-cols-2">
          <div className="border-border/50 flex items-center gap-3 border-r border-b pt-1 pr-5 pb-4">
            <span className="bg-muted text-muted-foreground shrink-0 rounded-xs px-1.5 py-0.5 font-mono text-[11px]">
              {paddedSites[0].code}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm">{paddedSites[0].site}</span>
            <span className="text-sm tabular-nums">{paddedSites[0].count}</span>
          </div>
          <div className="border-border/50 flex items-center gap-3 border-b pt-1 pb-4 pl-5">
            <span className="bg-muted text-muted-foreground shrink-0 rounded-xs px-1.5 py-0.5 font-mono text-[11px]">
              {paddedSites[1].code}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm">{paddedSites[1].site}</span>
            <span className="text-sm tabular-nums">{paddedSites[1].count}</span>
          </div>
          <div className="border-border/50 flex items-center gap-3 border-r pt-4 pr-5 pb-1">
            <span className="bg-muted text-muted-foreground shrink-0 rounded-xs px-1.5 py-0.5 font-mono text-[11px]">
              {paddedSites[2].code}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm">{paddedSites[2].site}</span>
            <span className="text-sm tabular-nums">{paddedSites[2].count}</span>
          </div>
          <div className="flex items-center gap-3 pt-4 pb-1 pl-5">
            <span className="bg-muted text-muted-foreground shrink-0 rounded-xs px-1.5 py-0.5 font-mono text-[11px]">
              {paddedSites[3].code}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm">{paddedSites[3].site}</span>
            <span className="text-sm tabular-nums">{paddedSites[3].count}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
