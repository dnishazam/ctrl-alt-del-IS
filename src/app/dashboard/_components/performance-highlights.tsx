"use client";

import Link from "next/link";

import { ArrowRight } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer } from "@/components/ui/chart";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export interface ToolHighlightItem {
  assetCode: string;
  start: number;
  duration: number;
  toolName: string;
  availablePct: number;
  storageLocation: string;
  status: string;
  initials: string;
}

const chartConfig = {
  duration: {
    label: "Availability",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

function ToolHighlightBar({
  height = 0,
  payload,
  width = 0,
  x = 0,
  y = 0,
}: {
  height?: number;
  payload?: ToolHighlightItem;
  width?: number;
  x?: number;
  y?: number;
}) {
  if (!payload) {
    return null;
  }

  const barHeight = Math.min(32, height);
  const barY = y + (height - barHeight) / 2;
  const radius = barHeight / 2;
  const fillWidth = Math.max(width * (payload.availablePct / 100), 86);
  const avatarSize = 22;
  const avatarX = x + 8;
  const avatarY = barY + (barHeight - avatarSize) / 2 - 1.5;
  const labelX = avatarX + avatarSize + 10;

  return (
    <g>
      <rect
        fill="color-mix(in oklch, var(--color-duration) 18%, transparent)"
        height={barHeight}
        rx={radius}
        width={width}
        x={x}
        y={barY}
      />
      <rect fill="var(--color-duration)" height={barHeight} rx={radius} width={fillWidth} x={x} y={barY} />

      <foreignObject
        height={avatarSize + 4}
        overflow="visible"
        width={avatarSize + 4}
        x={avatarX - 2}
        y={avatarY}
      >
        <Tooltip>
          <TooltipTrigger
            aria-label={payload.toolName}
            className="focus-visible:ring-ring flex size-5 rounded-full outline-none focus-visible:ring-2"
            type="button"
          >
            <Avatar className="bg-muted size-5" size="sm">
              <AvatarFallback className="text-foreground">{payload.initials}</AvatarFallback>
            </Avatar>
          </TooltipTrigger>
          <TooltipContent side="top" sideOffset={8}>
            <div className="grid gap-1">
              <p className="font-medium">{payload.toolName}</p>
              <p>
                {payload.assetCode} · {payload.status.replaceAll("_", " ")}
              </p>
              <p>Location: {payload.storageLocation}</p>
            </div>
          </TooltipContent>
        </Tooltip>
      </foreignObject>

      <text
        dominantBaseline="middle"
        x={labelX}
        y={barY + barHeight / 2 + 0.5}
        className="fill-primary-foreground text-xs font-medium"
      >
        {payload.toolName}
      </text>

      <text
        dominantBaseline="middle"
        fill="var(--foreground)"
        fontSize={11}
        textAnchor="end"
        x={x + width - 10}
        y={barY + barHeight / 2 + 0.5}
        className="font-medium tabular-nums"
      >
        {payload.availablePct}%
      </text>
    </g>
  );
}

export function PerformanceHighlights({ items }: { items: ToolHighlightItem[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-sm">Inventory Availability Highlights</CardTitle>
        <CardAction className="text-muted-foreground flex items-center gap-1 text-xs">
          <Link href="/tools" className="flex items-center gap-1 hover:underline">
            All Tools <ArrowRight className="size-4" />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-70 w-full">
          <BarChart
            accessibilityLayer
            data={items}
            layout="vertical"
            margin={{ bottom: 0, left: 0, right: 8, top: 0 }}
          >
            <CartesianGrid horizontal={false} strokeDasharray="4 4" />
            <XAxis
              axisLine={false}
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
              tickLine={false}
              tickMargin={10}
              ticks={[0, 25, 50, 75, 100]}
              type="number"
            />
            <YAxis axisLine={false} dataKey="assetCode" tickLine={false} tickMargin={10} type="category" width={60} />
            <Bar dataKey="start" fill="transparent" stackId="audit" />
            <Bar dataKey="duration" shape={<ToolHighlightBar />} stackId="audit" />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}