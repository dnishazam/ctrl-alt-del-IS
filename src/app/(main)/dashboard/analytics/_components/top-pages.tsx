import { Ellipsis } from "lucide-react";

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export interface TopToolItem {
  id: number;
  tool: string;
  trips: string;
  avail: string;
  missing: string;
}

export function TopPages({ items }: { items: TopToolItem[] }) {
  return (
    <Card className="h-full gap-2">
      <CardHeader>
        <CardTitle className="font-normal">Most Dispatched Tools</CardTitle>
        <CardAction>
          <Ellipsis className="size-4" />
        </CardAction>
      </CardHeader>

      <CardContent className="px-0">
        <Table className="[&_td:first-child]:pl-4 [&_td:last-child]:pr-4 [&_th:first-child]:pl-4 [&_th:last-child]:pr-4">
          <TableHeader className="[&_tr]:border-border/50">
            <TableRow className="hover:bg-transparent">
              <TableHead className="h-8" />
              <TableHead className="h-8 w-20 text-right font-normal">Trips</TableHead>
              <TableHead className="h-8 w-24 text-right font-normal">Available</TableHead>
              <TableHead className="h-8 w-20 text-right font-normal">Missing</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr]:border-border/50">
            {items.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={4} className="text-muted-foreground py-8 text-center text-sm">
                  No tool records in database yet.
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow className="hover:bg-transparent" key={item.id}>
                  <TableCell className="max-w-0 truncate py-4 font-medium">{item.tool}</TableCell>
                  <TableCell className="text-right tabular-nums">{item.trips}</TableCell>
                  <TableCell className="text-muted-foreground text-right tabular-nums">{item.avail}</TableCell>
                  <TableCell className="text-muted-foreground text-right tabular-nums">{item.missing}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
