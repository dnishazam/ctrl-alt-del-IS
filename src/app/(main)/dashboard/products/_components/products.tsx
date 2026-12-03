"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useTable } from "@tanstack/react-table";
import { FolderPlus, Search } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { dataTableFeatures } from "@/lib/data-table-features";

import { createToolCategory, updateToolExceptionStatus } from "./actions";
import { type Product, type ProductStatus, statuses } from "./data";
import { ProductForm } from "./product-form";
import { createProductsColumns } from "./products-columns";
import { ProductsTable } from "./products-table";

function normalizeStatusLabel(raw: string): string {
  const cleaned = raw.trim().replaceAll("_", " ").toLowerCase();
  if (!cleaned) return "Available";
  return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function Products({
  initialTools,
  categories: initialCategories,
}: {
  initialTools: Product[];
  categories: string[];
}) {
  const [products, setProducts] = useState<Product[]>(initialTools);
  const [categories, setCategories] = useState<string[]>(initialCategories);
  const [editor, setEditor] = useState<Product | null>(null);

  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);

  useEffect(() => {
    setProducts(initialTools);
  }, [initialTools]);

  useEffect(() => {
    setCategories(initialCategories);
  }, [initialCategories]);

  const handleCategoryAdded = useCallback((name: string) => {
    setCategories((prev) => (prev.includes(name) ? prev : [...prev, name].sort()));
  }, []);

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    setSavingCategory(true);
    const res = await createToolCategory(trimmed);
    setSavingCategory(false);

    if (!res.ok) {
      toast.error(res.error);
      return;
    }

    handleCategoryAdded(res.category.name);
    setNewCategoryName("");
    setAddingCategory(false);
    toast.success(`Added category "${res.category.name}".`);
  }

  const editProduct = useCallback((product: Product) => setEditor(product), []);

  const duplicateProduct = useCallback((product: Product) => {
    const id = crypto.randomUUID();
    setProducts((current) => [
      {
        ...product,
        id,
        name: `${product.name} (copy)`,
        sku: `COPY-${id.replaceAll("-", "").slice(0, 8)}`,
        status: "Available",
        sold: 0,
      },
      ...current,
    ]);
    toast.success("Tool duplicated in view.");
  }, []);

  const handleStatusChange = useCallback(async (product: Product, nextStatus: "Maintenance" | "Missing" | "Normal") => {
    const res = await updateToolExceptionStatus({
      toolId: product.id,
      status: nextStatus,
    });

    if (!res.ok) {
      toast.error(res.error);
      return;
    }

    setProducts((current) =>
      current.map((p) => (p.id === product.id ? { ...p, status: res.status as ProductStatus } : p)),
    );
    toast.success(`${product.name} status updated to ${res.status}.`);
  }, []);

  const columns = useMemo(
    () => createProductsColumns(editProduct, duplicateProduct, handleStatusChange),
    [editProduct, duplicateProduct, handleStatusChange],
  );

  const filterOptions = useMemo(() => {
    const merged = new Set<string>([
      ...statuses.map((s) => normalizeStatusLabel(String(s))),
      ...products.map((p) => normalizeStatusLabel(String(p.status))),
    ]);
    return Array.from(merged);
  }, [products]);

  const table = useTable({
    features: dataTableFeatures,
    data: products,
    columns,
    initialState: {
      columnVisibility: { search: false },
      pagination: { pageIndex: 0, pageSize: 10 },
    },
    getRowId: (row) => row.id,
    autoResetPageIndex: false,
    enableRowSelection: true,
    enableSorting: false,
  });

  const search = (table.getColumn("search")?.getFilterValue() as string | undefined) ?? "";
  const status = (table.getColumn("status")?.getFilterValue() as string | undefined) ?? "All";
  const category = (table.getColumn("category")?.getFilterValue() as string | undefined) ?? "All";

  function filterColumn(id: string, value: string) {
    table.getColumn(id)?.setFilterValue(!value || (id !== "search" && value === "All") ? undefined : value);
    table.setPageIndex(0);
  }

  function resetFilters() {
    table.resetColumnFilters();
    table.setPageIndex(0);
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 px-4 md:px-6">
        <InputGroup className="h-7 w-full rounded-[min(var(--radius-md),10px)] sm:w-64">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            className="h-7"
            type="text"
            aria-label="Search tools"
            placeholder="Search tools…"
            value={search}
            onChange={(event) => filterColumn("search", event.target.value)}
          />
        </InputGroup>
        <div className="flex flex-wrap items-center gap-2">
          {(search || status !== "All" || category !== "All") && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Clear filters
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => setAddingCategory((prev) => !prev)}>
            <FolderPlus className="mr-1.5 size-4" />
            {addingCategory ? "Close" : "Add category"}
          </Button>
          <Select value={status} onValueChange={(value) => filterColumn("status", value)}>
            <SelectTrigger size="sm" aria-label="Filter tool status" className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectGroup>
                <SelectItem value="All">All statuses</SelectItem>
                {filterOptions.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select value={category} onValueChange={(value) => filterColumn("category", value)}>
            <SelectTrigger size="sm" aria-label="Filter tool category" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectGroup>
                <SelectItem value="All">All categories</SelectItem>
                {categories.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      {addingCategory && (
        <form
          onSubmit={handleCreateCategory}
          className="bg-muted/30 mx-4 flex flex-wrap items-center gap-2 rounded-md border px-3 py-2.5 md:mx-6"
        >
          <Input
            className="h-8 max-w-xs"
            placeholder="New tool category name..."
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            required
          />
          <Button type="submit" size="sm" disabled={savingCategory}>
            {savingCategory ? "Saving..." : "Save category"}
          </Button>
        </form>
      )}

      <ProductsTable table={table} onReset={resetFilters} />

      {editor && (
        <ProductForm
          product={editor}
          products={products}
          categories={categories}
          onCategoryCreated={handleCategoryAdded}
          onClose={() => setEditor(null)}
          onSave={async (product) => {
            const nextOverride =
              product.status === "Maintenance" || product.status === "Missing" ? product.status : "Normal";
            await updateToolExceptionStatus({
              toolId: product.id,
              status: nextOverride,
            });
            setProducts((current) => current.map((p) => (p.id === product.id ? product : p)));
            setEditor(null);
            resetFilters();
            toast.success("Tool updated.");
          }}
        />
      )}
    </div>
  );
}
