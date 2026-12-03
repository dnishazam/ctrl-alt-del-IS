"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { AlertTriangle, CheckCircle2, Copy, Ellipsis, Pencil, Wrench } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DataTableFeatures } from "@/lib/data-table-features";

import { currency, number, type Product } from "./data";

// biome-ignore lint/suspicious/noExplicitAny: matches v9 ColumnDef generic contract with DataTableFeatures
export type ProductColumnDef = ColumnDef<DataTableFeatures, Product, any>;

function formatStatusLabel(raw: string): string {
  const cleaned = raw.trim().replaceAll("_", " ").toLowerCase();
  if (!cleaned) return "Available";
  return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function createProductsColumns(
  onEdit: (product: Product) => void,
  onDuplicate: (product: Product) => void,
  onStatusChange: (product: Product, nextStatus: "Maintenance" | "Missing" | "Normal") => void,
): ProductColumnDef[] {
  return [
    {
      id: "select",
      size: 44,
      minSize: 44,
      maxSize: 44,
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all rows"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
    },
    {
      id: "search",
      accessorFn: (row) => `${row.name} ${row.sku} ${row.category} ${row.status}`,
      filterFn: (row, _columnId, filterValue) => {
        const q = String(filterValue ?? "")
          .trim()
          .toLowerCase();
        if (!q) return true;
        return String(row.getValue("search") ?? "")
          .toLowerCase()
          .includes(q);
      },
    },
    {
      accessorKey: "name",
      header: "Tool",
      minSize: 200,
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    },
    {
      accessorKey: "sku",
      header: "Code / SKU",
      minSize: 120,
      cell: ({ row }) => <span className="font-mono text-xs">{row.original.sku}</span>,
    },
    {
      accessorKey: "category",
      header: "Category",
      minSize: 140,
      filterFn: (row, columnId, filterValue) => {
        const val = String(filterValue ?? "All");
        if (!val || val === "All") return true;
        return String(row.getValue(columnId) ?? "") === val;
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      minSize: 120,
      filterFn: (row, columnId, filterValue) => {
        const val = String(filterValue ?? "All");
        if (!val || val === "All") return true;
        const current = formatStatusLabel(String(row.getValue(columnId) ?? ""));
        return current.toLowerCase() === val.toLowerCase();
      },
      cell: ({ row }) => {
        const label = formatStatusLabel(String(row.original.status ?? "Available"));
        const isMissing = label === "Missing" || label === "Retired" || label === "Archived";
        const isMaintenance = label === "Maintenance";
        return <Badge variant={isMissing ? "destructive" : isMaintenance ? "secondary" : "default"}>{label}</Badge>;
      },
    },
    {
      accessorKey: "stock",
      header: "Available",
      minSize: 120,
      cell: ({ row }) => {
        const qty = Number(row.original.stock ?? 0);
        return (
          <Badge variant={qty === 0 ? "destructive" : "default"} className="tabular-nums">
            {number.format(qty)} available
          </Badge>
        );
      },
    },
    {
      accessorKey: "price",
      header: "Unit value",
      minSize: 110,
      cell: ({ row }) => <span className="tabular-nums">{currency.format(Number(row.original.price ?? 0))}</span>,
    },
    {
      accessorKey: "sold",
      header: "Dispatched",
      minSize: 110,
      cell: ({ row }) => <span className="tabular-nums">{number.format(Number(row.original.sold ?? 0))}</span>,
    },
    {
      id: "actions",
      size: 48,
      minSize: 48,
      maxSize: 48,
      cell: ({ row }) => {
        const item = row.original;
        const currentStatus = formatStatusLabel(String(item.status ?? ""));
        const isException = currentStatus === "Maintenance" || currentStatus === "Missing";

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Row actions">
                <Ellipsis />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(item)}>
                <Pencil className="mr-2 size-4" />
                Edit tool
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDuplicate(item)}>
                <Copy className="mr-2 size-4" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {currentStatus !== "Maintenance" && (
                <DropdownMenuItem onClick={() => onStatusChange(item, "Maintenance")}>
                  <Wrench className="mr-2 size-4" />
                  Mark as Maintenance
                </DropdownMenuItem>
              )}
              {currentStatus !== "Missing" && (
                <DropdownMenuItem variant="destructive" onClick={() => onStatusChange(item, "Missing")}>
                  <AlertTriangle className="mr-2 size-4" />
                  Mark as Missing
                </DropdownMenuItem>
              )}
              {isException && (
                <DropdownMenuItem onClick={() => onStatusChange(item, "Normal")}>
                  <CheckCircle2 className="mr-2 size-4" />
                  Restore to normal
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];
}
