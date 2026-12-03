import { ArrowDownRight, ArrowUpRight, Ellipsis } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface AnalyticsKpiStripProps {
  totalTools: number;
  availableUnits: number;
  onOutstationUnits: number;
  activeTrips: number;
  missingOrDamagedUnits: number;
  maintenanceUnits: number;
}

export function AnalyticsKpiStrip({
  totalTools,
  availableUnits,
  onOutstationUnits,
  activeTrips,
  missingOrDamagedUnits,
  maintenanceUnits,
}: AnalyticsKpiStripProps) {
  const availRate = totalTools > 0 ? ((availableUnits / totalTools) * 100).toFixed(1) : "0.0";

  return (
    <div className="bg-card ring-foreground/10 overflow-hidden rounded-xl shadow-xs ring-1">
      <div className="grid divide-y *:data-[slot=card]:rounded-none *:data-[slot=card]:ring-0 md:grid-cols-2 md:divide-x md:divide-y-0 xl:grid-cols-5">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-normal">Total Tools</CardTitle>
            <CardAction>
              <Ellipsis className="size-4" />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="text-2xl leading-none tracking-tight tabular-nums">{totalTools}</div>
              <Badge className="bg-green-500/10 text-green-700 dark:bg-green-500/15 dark:text-green-300">
                <ArrowUpRight />
                DB Live
              </Badge>
            </div>
            <div className="text-muted-foreground flex items-center gap-2 text-xs">
              <span>all registered units</span>
              <span>•</span>
              <span>tool_audit_db</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-normal">Available in Store</CardTitle>
            <CardAction>
              <Ellipsis className="size-4" />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="text-2xl leading-none tracking-tight tabular-nums">{availableUnits}</div>
              <Badge className="bg-green-500/10 text-green-700 dark:bg-green-500/15 dark:text-green-300">
                <ArrowUpRight />
                {availRate}%
              </Badge>
            </div>
            <div className="text-muted-foreground flex items-center gap-2 text-xs">
              <span>ready for dispatch</span>
              <span>•</span>
              <span>live stock</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-normal">On Outstation</CardTitle>
            <CardAction>
              <Ellipsis className="size-4" />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="text-2xl leading-none tracking-tight tabular-nums">{onOutstationUnits}</div>
              <Badge className="bg-green-500/10 text-green-700 dark:bg-green-500/15 dark:text-green-300">
                <ArrowUpRight />
                {activeTrips} trips
              </Badge>
            </div>
            <div className="text-muted-foreground flex items-center gap-2 text-xs">
              <span>checked out to sites</span>
              <span>•</span>
              <span>active trips</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-normal">In Maintenance</CardTitle>
            <CardAction>
              <Ellipsis className="size-4" />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="text-2xl leading-none tracking-tight tabular-nums">{maintenanceUnits}</div>
              <Badge className="bg-green-500/10 text-green-700 dark:bg-green-500/15 dark:text-green-300">Service</Badge>
            </div>
            <div className="text-muted-foreground flex items-center gap-2 text-xs">
              <span>calibration &amp; repair</span>
              <span>•</span>
              <span>live status</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-normal">Missing / Damaged</CardTitle>
            <CardAction>
              <Ellipsis className="size-4" />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="text-2xl leading-none tracking-tight tabular-nums">{missingOrDamagedUnits}</div>
              <Badge className="bg-destructive/10 text-destructive">
                <ArrowDownRight />
                Audit
              </Badge>
            </div>
            <div className="text-muted-foreground flex items-center gap-2 text-xs">
              <span>needs follow-up</span>
              <span>•</span>
              <span>return audit</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
