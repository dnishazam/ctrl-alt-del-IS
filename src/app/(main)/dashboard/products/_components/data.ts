export const defaultCategories = [
  "Test & Measurement",
  "Power & Soldering",
  "IoT & Networking",
  "Field & Safety Gear",
  "Hand & Assembly Tools",
] as const;

export const manualToolStatuses = ["Maintenance", "Missing"] as const;
export const statuses = ["Available", "In Use", "Maintenance", "Missing", "Retired"] as const;

export type ManualToolStatus = (typeof manualToolStatuses)[number];
export type ToolStatus = (typeof statuses)[number];
export type ProductStatus = ToolStatus | "Active" | "Draft" | "Archived";

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  status: ProductStatus;
  price: number;
  stock: number;
  sold: number;
}

export const currency = new Intl.NumberFormat("en-MY", {
  style: "currency",
  currency: "MYR",
});

export const number = new Intl.NumberFormat("en-MY");
