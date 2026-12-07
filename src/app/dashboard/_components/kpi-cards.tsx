import { ArrowUp, Info } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface DashboardKpis {
  totalTools: number;
  totalUnits: number;
  availableUnits: number;
  activeDispatches: number;
  totalDispatches: number;
  totalSites: number;
  incompleteSites: number;
  auditLogsCount: number;
}

export function KpiCards({ kpis }: { kpis: DashboardKpis }) {
  const availPct =
    kpis.totalUnits > 0 ? `${Math.round((kpis.availableUnits / kpis.totalUnits) * 100)}%` : "0%";

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total Tool Units</CardTitle>
            <CardAction>
              <Info className="text-muted-foreground size-3" />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-foreground text-3xl leading-none tracking-tight">{kpis.totalUnits}</span>
              <Badge className="rounded-sm border-green-600/50 bg-green-500/10 px-1 text-xs font-normal text-green-700 dark:border-green-800/50 dark:bg-green-500/15 dark:text-green-300">
                <ArrowUp />
                {availPct}
              </Badge>
            </div>
            <div className="text-muted-foreground text-right text-xs">
              {kpis.availableUnits} available · {kpis.totalTools} asset types
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Outstation Dispatches</CardTitle>
            <CardAction>
              <Info className="text-muted-foreground size-3" />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-foreground text-3xl leading-none tracking-tight">
                {kpis.activeDispatches}
              </span>
              <Badge className="rounded-sm border-green-600/50 bg-green-500/10 px-1 text-xs font-normal text-green-700 dark:border-green-800/50 dark:bg-green-500/15 dark:text-green-300">
                Active
              </Badge>
            </div>
            <div className="text-muted-foreground text-right text-xs">
              {kpis.totalDispatches} total dispatches recorded
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Sites Readiness</CardTitle>
            <CardAction>
              <Info className="text-muted-foreground size-3" />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col">
            <div className="text-foreground text-3xl leading-none tracking-tight">{kpis.totalSites}</div>
            <div className="text-muted-foreground text-right text-xs">
              {kpis.incompleteSites} incomplete · {Math.max(0, kpis.totalSites - kpis.incompleteSites)} complete
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Audit Logs</CardTitle>
            <CardAction>
              <Info className="text-muted-foreground size-3" />
            </CardAction>
          </CardHeader>
          <CardContent className="flex flex-col">
            <div className="text-foreground text-3xl leading-none tracking-tight">{kpis.auditLogsCount}</div>
            <div className="text-muted-foreground text-right text-xs">recorded tool movements &amp; checks</div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}