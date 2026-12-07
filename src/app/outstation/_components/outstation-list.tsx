"use client";

import { Eye, Truck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import type { OutstationDispatchSummary } from "./data";

export function OutstationList({
  dispatches,
  selectedDispatchCode,
  onSelectDispatch,
}: {
  dispatches: OutstationDispatchSummary[];
  selectedDispatchCode?: string;
  onSelectDispatch: (dispatch: OutstationDispatchSummary) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Truck className="size-4" />
          List of Dispatches ({dispatches.length})
        </CardTitle>
        <CardDescription>
          Click Preview Slip on any dispatch to view or print its slip.
        </CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Project</TableHead>
              <TableHead>Destination</TableHead>
              <TableHead>PIC</TableHead>
              <TableHead>Dates</TableHead>
              <TableHead>Tools Out</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dispatches.map((d) => {
              const isSelected = selectedDispatchCode === d.dispatchCode;
              return (
                <TableRow key={d.id} className={isSelected ? "bg-muted/50" : undefined}>
                  <TableCell className="font-medium">{d.dispatchCode}</TableCell>
                  <TableCell>{d.projectName}</TableCell>
                  <TableCell>{d.destination}</TableCell>
                  <TableCell>{d.picName}</TableCell>
                  <TableCell className="text-muted-foreground text-xs">
                    {d.departDate} → {d.expectedReturnDate}
                  </TableCell>
                  <TableCell className="text-xs">
                    {d.totalQtyOut} unit(s) ({d.items.length} item)
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {d.status.replaceAll("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      onClick={() => onSelectDispatch(d)}
                    >
                      <Eye className="mr-1 size-3.5" />
                      Preview Slip
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
            {dispatches.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-muted-foreground py-8 text-center text-sm">
                  No outstation dispatches in database yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}