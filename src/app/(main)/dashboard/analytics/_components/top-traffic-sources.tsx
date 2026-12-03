"use client";

import { Ellipsis } from "lucide-react";
import { Bar, BarChart, CartesianGrid, LabelList, type LabelProps, XAxis, YAxis } from "recharts";

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const chartConfig = {
  count: {
    color: "var(--chart-1)",
    label: "Units",
  },
} satisfies ChartConfig;

export type BreakdownDatum = {
  label: string;
  name: string;
  count: number;
};

function renderValueLabel(props: LabelProps) {
  const { height, value, y } = props;

  return (
    <text
      className="fill-foreground"
      dominantBaseline="middle"
      dx={-6}
      fontSize={14}
      textAnchor="end"
      x="100%"
      y={Number(y) + Number(height) / 2}
    >
      {value}
    </text>
  );
}

function BreakdownBarChart({ data }: { data: BreakdownDatum[] }) {
  if (data.length === 0) {
    return (
      <div className="text-muted-foreground flex h-64 items-center justify-center text-sm">
        No records found in database.
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="h-64 w-full">
      <BarChart
        accessibilityLayer
        data={data}
        layout="vertical"
        margin={{
          left: 0,
          right: 48,
        }}
      >
        <CartesianGrid horizontal={false} vertical={false} />
        <YAxis dataKey="name" hide tickLine={false} tickMargin={10} type="category" />
        <XAxis dataKey="count" hide type="number" />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
        <Bar barSize={40} dataKey="count" fill="var(--color-count)" fillOpacity={0.5} radius={8}>
          <LabelList className="fill-foreground" dataKey="name" fontSize={14} offset={12} position="insideLeft" />
          <LabelList content={renderValueLabel} dataKey="label" />
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}

export function TopTrafficSources({
  categories,
  locations,
  pics,
}: {
  categories: BreakdownDatum[];
  locations: BreakdownDatum[];
  pics: BreakdownDatum[];
}) {
  return (
    <Card className="h-full gap-2">
      <CardHeader>
        <CardTitle className="font-normal">Inventory Distribution</CardTitle>
        <CardAction>
          <Ellipsis className="size-4" />
        </CardAction>
      </CardHeader>

      <CardContent className="px-0">
        <Tabs defaultValue="categories" className="flex flex-col gap-3">
          <TabsList className="w-full justify-start border-b px-2.5" variant="line">
            <TabsTrigger className="flex-none font-normal" value="categories">
              Categories
            </TabsTrigger>
            <TabsTrigger className="flex-none font-normal" value="locations">
              Locations
            </TabsTrigger>
            <TabsTrigger className="flex-none font-normal" value="pic">
              By PIC
            </TabsTrigger>
          </TabsList>

          <TabsContent value="categories" className="px-4">
            <BreakdownBarChart data={categories} />
          </TabsContent>

          <TabsContent value="locations" className="px-4">
            <BreakdownBarChart data={locations} />
          </TabsContent>

          <TabsContent value="pic" className="px-4">
            <BreakdownBarChart data={pics} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
