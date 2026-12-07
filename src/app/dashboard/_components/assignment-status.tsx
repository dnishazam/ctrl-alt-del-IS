"use client";

import Link from "next/link";

import { ArrowRight } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

export interface CategoryChartDatum {
  categoryName: string;
  available: number;
  outstation: number;
  issues: number;
}

function AvailableLegendIcon() {
  return <span className="bg-chart-3 block size-2 rounded-[2px]" />;
}

function OutstationLegendIcon() {
  return <span className="bg-chart-2 block size-2 rounded-[2px]" />;
}

function IssuesLegendIcon() {
  return <span className="bg-destructive block size-2 rounded-[2px]" />;
}

const chartConfig = {
  available: {
    label: "Available",
    color: "var(--chart-3)",
    icon: AvailableLegendIcon,
  },
  outstation: {
    label: "Outstation",
    color: "var(--chart-2)",
    icon: OutstationLegendIcon,
  },
  issues: {
    label: "Maintenance / Missing",
    color: "var(--destructive)",
    icon: IssuesLegendIcon,
  },
} satisfies ChartConfig;

function AuditDotPattern({ color, id }: { color: string; id: string }) {
  return (
    <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill={color} fillOpacity="0.7" />
      <circle cx="1.5" cy="1.5" r="0.8" fill={color} fillOpacity="0.25" />
      <circle cx="4.5" cy="4.5" r="0.8" fill={color} fillOpacity="0.25" />
    </pattern>
  );
}

export function AssignmentStatus({ data }: { data: CategoryChartDatum[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-sm">Tool Stock by Category</CardTitle>
        <CardAction className="text-muted-foreground flex items-center gap-1 text-xs">
          <Link href="/tools" className="flex items-center gap-1 hover:underline">
            View Tools <ArrowRight className="size-4" />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-70 w-full">
          <BarChart accessibilityLayer data={data} margin={{ left: 0, right: 0, top: 0, bottom: 0 }}>
            <defs>
              <AuditDotPattern color="var(--color-available)" id="audit-available-pattern" />
              <AuditDotPattern color="var(--color-outstation)" id="audit-outstation-pattern" />
              <AuditDotPattern color="var(--color-issues)" id="audit-issues-pattern" />
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis axisLine={false} dataKey="categoryName" tickLine={false} tickMargin={10} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />
            <ChartLegend content={<ChartLegendContent className="justify-start" />} verticalAlign="top" />
            <Bar
              dataKey="available"
              fill="url(#audit-available-pattern)"
              radius={4}
              stroke="var(--color-available)"
              strokeOpacity={0.45}
              strokeWidth={0.5}
            />
            <Bar
              dataKey="outstation"
              fill="url(#audit-outstation-pattern)"
              radius={4}
              stroke="var(--color-outstation)"
              strokeOpacity={0.5}
              strokeWidth={0.5}
            />
            <Bar
              dataKey="issues"
              fill="url(#audit-issues-pattern)"
              radius={4}
              stroke="var(--color-issues)"
              strokeOpacity={0.5}
              strokeWidth={0.5}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}