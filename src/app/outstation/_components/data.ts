import { addDays, format } from "date-fns";

export interface OutstationToolOption {
  id: string;
  name: string;
  assetCode: string;
  category: string;
  availableQty: number;
  totalQty: number;
}

export interface OutstationUserOption {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface OutstationSiteOption {
  id: string;
  siteName: string;
  address: string;
  defaultPicUserId: number | null;
  picName: string;
  picEmail: string;
}

export interface OutstationDispatchItem {
  id: string;
  toolId: string;
  name: string;
  assetCode: string;
  category: string;
  quantity: number;
  availableQty: number;
  notes?: string;
}

export interface OutstationDispatchSummary {
  id: number;
  dispatchCode: string;
  projectName: string;
  destination: string;
  picUserId: number | null;
  picName: string;
  approvedByUserId: number | null;
  departDate: string;
  expectedReturnDate: string;
  status: string;
  remarks: string;
  updatedAt?: string;
  totalQtyOut: number;
  items: OutstationDispatchItem[];
}

export const OUTSTATION_PAPER_WIDTH = 816;
export const OUTSTATION_PAPER_HEIGHT = 1056;
export const OUTSTATION_PAPER_SCALE = 0.6;

export interface OutstationFormValues {
  dispatchCode: string;
  projectName: string;
  destinationSite: string;
  siteAddress: string;
  picUserId: number | null;
  approvedByUserId: number | null;
  departDate: string;
  expectedReturnDate: string;
  remarks: string;
  items: OutstationDispatchItem[];
}

export function createDefaultOutstationValues(params: {
  nextDispatchCode?: string;
  sites: OutstationSiteOption[];
  users: OutstationUserOption[];
}): OutstationFormValues {
  const today = new Date();
  const firstSite = params.sites[0];
  const defaultPic =
    (firstSite?.defaultPicUserId ? params.users.find((u) => u.id === firstSite.defaultPicUserId) : undefined) ??
    params.users.find((u) => u.role === "technician") ??
    params.users[0];
  const approver = params.users.find((u) => u.role === "storekeeper" || u.role === "admin");

  return {
    dispatchCode: params.nextDispatchCode ?? `OUT-${format(today, "yyyyMMdd")}-01`,
    projectName: "",
    destinationSite: firstSite?.siteName ?? "",
    siteAddress: firstSite?.address ?? "",
    picUserId: defaultPic?.id ?? null,
    approvedByUserId: approver?.id ?? null,
    departDate: format(today, "yyyy-MM-dd"),
    expectedReturnDate: format(addDays(today, 3), "yyyy-MM-dd"),
    remarks: "",
    items: [],
  };
}

export function getTotalDispatchedUnits(form: OutstationFormValues) {
  return (form.items ?? []).reduce((sum, item) => {
    const qty = Number.isFinite(item.quantity) ? item.quantity : 0;
    return sum + Math.max(0, qty);
  }, 0);
}