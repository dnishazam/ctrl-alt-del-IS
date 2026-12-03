"use client";

import { useState } from "react";

import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { createToolCategory } from "./actions";
import { defaultCategories, type Product, type ProductStatus } from "./data";

interface ProductFormProps {
  product: Product | null;
  products: Product[];
  categories?: string[];
  onCategoryCreated?: (categoryName: string) => void;
  onClose: () => void;
  onSave: (product: Product) => void;
}

export function ProductForm({ product, products, categories, onCategoryCreated, onClose, onSave }: ProductFormProps) {
  const baseCategories = categories && categories.length > 0 ? categories : [...defaultCategories];
  const [categoryList, setCategoryList] = useState<string[]>(baseCategories);
  const [category, setCategory] = useState<string>(product?.category ?? baseCategories[0] ?? "General");

  const initialException: "Normal" | "Maintenance" | "Missing" =
    product?.status === "Maintenance" || product?.status === "Missing" ? product.status : "Normal";
  const [statusChoice, setStatusChoice] = useState<"Normal" | "Maintenance" | "Missing">(initialException);

  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [savingCategory, setSavingCategory] = useState(false);
  const [error, setError] = useState("");

  async function handleAddCategory() {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    setSavingCategory(true);
    const res = await createToolCategory(trimmed);
    setSavingCategory(false);

    if (!res.ok) {
      toast.error(res.error);
      return;
    }

    const createdName = res.category.name;
    setCategoryList((prev) => (prev.includes(createdName) ? prev : [...prev, createdName]));
    setCategory(createdName);
    onCategoryCreated?.(createdName);
    setNewCategoryName("");
    setAddingCategory(false);
    toast.success(`Category "${createdName}" added.`);
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{product ? "Edit tool" : "Add tool"}</DialogTitle>
          <DialogDescription>
            Normal availability is automatic; only Maintenance or Missing can be set manually.
          </DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const name = String(form.get("name") ?? "").trim();
            const sku = String(form.get("sku") ?? "")
              .trim()
              .toUpperCase();
            const price = Number(form.get("price"));
            const stock = Number(form.get("stock"));
            if (!name || !sku || !Number.isFinite(price) || price < 0 || !Number.isSafeInteger(stock) || stock < 0) {
              setError("Enter a name, unique code/SKU, valid unit value, and whole-number stock quantity.");
              return;
            }
            if (products.some((p) => p.id !== product?.id && p.sku.toUpperCase() === sku)) {
              setError("This code/SKU is already in use. Enter a unique code.");
              return;
            }

            const resolvedStatus: ProductStatus =
              statusChoice === "Normal" ? (stock > 0 ? "Available" : "In Use") : statusChoice;

            onSave({
              id: product?.id ?? crypto.randomUUID(),
              name,
              sku,
              category,
              status: resolvedStatus,
              price,
              stock,
              sold: product?.sold ?? 0,
            });
          }}
        >
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="product-name">Tool name</FieldLabel>
              <Input id="product-name" name="name" defaultValue={product?.name} required maxLength={100} />
            </Field>
            <Field data-invalid={!!error}>
              <FieldLabel htmlFor="product-sku">Tool code / SKU</FieldLabel>
              <Input
                id="product-sku"
                name="sku"
                defaultValue={product?.sku}
                required
                maxLength={40}
                aria-invalid={!!error}
                aria-describedby={error ? "product-error" : undefined}
                onChange={() => setError("")}
              />
              {error && <FieldError id="product-error">{error}</FieldError>}
            </Field>
            <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="product-category">Category</FieldLabel>
                  <button
                    type="button"
                    onClick={() => setAddingCategory((prev) => !prev)}
                    className="text-primary inline-flex items-center gap-1 text-xs hover:underline"
                  >
                    <Plus className="size-3" />
                    {addingCategory ? "Cancel" : "New category"}
                  </button>
                </div>
                {addingCategory ? (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Category name"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                    />
                    <Button type="button" size="sm" disabled={savingCategory} onClick={handleAddCategory}>
                      {savingCategory ? "Saving..." : "Add"}
                    </Button>
                  </div>
                ) : (
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger id="product-category" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {categoryList.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="product-status">Status override</FieldLabel>
                <Select
                  value={statusChoice}
                  onValueChange={(value) => setStatusChoice(value as "Normal" | "Maintenance" | "Missing")}
                >
                  <SelectTrigger id="product-status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="Normal">Normal (Auto by stock)</SelectItem>
                      <SelectItem value="Maintenance">Maintenance</SelectItem>
                      <SelectItem value="Missing">Missing</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="product-price">Unit value</FieldLabel>
                <Input
                  id="product-price"
                  name="price"
                  type="number"
                  min="0"
                  max="1000000"
                  step="0.01"
                  defaultValue={product?.price}
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="product-stock">Stock quantity</FieldLabel>
                <Input
                  id="product-stock"
                  name="stock"
                  type="number"
                  min="0"
                  max="1000000"
                  step="1"
                  defaultValue={product?.stock ?? 0}
                  required
                />
              </Field>
            </FieldGroup>
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">{product ? "Save changes" : "Add tool"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
