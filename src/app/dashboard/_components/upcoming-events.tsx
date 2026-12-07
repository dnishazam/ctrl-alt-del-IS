import Link from "next/link";

import { format } from "date-fns";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface DashboardSiteItem {
  id: number;
  siteName: string;
  status: "complete" | "incomplete";
  detail: string;
  updatedAt: string | Date | null;
}

export function UpcomingEvents({ sites }: { sites: DashboardSiteItem[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Sites &amp; Reported Issues</CardTitle>
        <CardAction className="text-muted-foreground flex items-center gap-1 text-xs">
          <Link href="/sites" className="flex items-center gap-1 hover:underline">
            View Sites <ArrowRight className="size-4" />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {sites.map((site) => {
          const parsedDate = site.updatedAt ? new Date(site.updatedAt) : new Date();
          const safeDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

          return (
            <div key={site.id} className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-2">
                <div className="size-11 shrink-0 overflow-hidden rounded-sm border">
                  <div className="bg-muted grid h-1/3 place-items-center border-b text-[10px] leading-none font-medium uppercase">
                    {format(safeDate, "MMM")}
                  </div>
                  <div className="grid h-2/3 place-items-center text-lg leading-none">{format(safeDate, "d")}</div>
                </div>

                <div className="flex min-w-0 flex-col gap-1">
                  <div className="truncate text-sm leading-none font-medium">{site.siteName}</div>
                  <div className="text-muted-foreground truncate text-xs leading-none">{site.detail}</div>
                </div>
              </div>
              <Badge
                variant="outline"
                className="shrink-0 rounded-md px-2.5 py-1 text-[10px] font-medium capitalize"
              >
                {site.status}
              </Badge>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}