import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface DashboardDispatchRow {
  id: number;
  dispatchCode: string;
  projectName: string;
  destination: string;
  picName: string;
  departDate: string;
  expectedReturnDate: string;
  status: string;
}

function getStatusBadgeClass(status: string) {
  switch (status) {
    case "completed":
      return "border-green-600/50 bg-green-50 text-green-600 dark:border-green-800/50 dark:bg-green-500/10 dark:text-green-400";
    case "overdue":
      return "border-destructive/50 bg-destructive/10 text-destructive dark:border-destructive/50 dark:bg-destructive/20";
    default:
      return "border-yellow-600/50 bg-yellow-50 text-yellow-700 dark:border-yellow-800/50 dark:bg-yellow-500/10 dark:text-yellow-300";
  }
}

export function ClassSchedule({ dispatches }: { dispatches: DashboardDispatchRow[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Outstation Dispatches</CardTitle>
        <CardAction className="text-muted-foreground flex items-center gap-1 text-xs">
          <Link href="/outstation" className="flex items-center gap-1 hover:underline">
            View Dispatches <ArrowRight className="size-4" />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-0">
        {dispatches.length > 0 ? (
          <div className="divide-border flex flex-col divide-y">
            {dispatches.map((item) => (
              <div
                key={item.id}
                className="bg-card hover:bg-muted/30 grid grid-cols-1 gap-3 py-3 transition-colors sm:grid-cols-[11rem_1fr_auto] sm:items-center"
              >
                <div className="flex gap-2">
                  <div className="bg-primary w-1 shrink-0 rounded-md" />
                  <div className="text-xs text-nowrap">
                    <div className="text-foreground font-medium">{item.dispatchCode}</div>
                    <div className="text-muted-foreground">
                      {item.departDate} → {item.expectedReturnDate}
                    </div>
                  </div>
                </div>

                <div className="flex min-w-0 flex-col gap-1">
                  <div className="text-foreground truncate text-sm leading-none font-medium">
                    {item.projectName}
                  </div>
                  <div className="text-muted-foreground truncate text-xs leading-none">
                    {item.destination} • PIC: {item.picName}
                  </div>
                </div>

                <Badge
                  variant="secondary"
                  className={`shrink-0 rounded-md px-2.5 py-1 text-[10px] font-medium capitalize ${getStatusBadgeClass(item.status)}`}
                >
                  {item.status.replaceAll("_", " ")}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-muted-foreground py-8 text-center text-sm">No dispatches found.</div>
        )}
      </CardContent>
    </Card>
  );
}