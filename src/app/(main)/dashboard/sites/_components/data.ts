export type SiteStatus = "complete" | "incomplete";

export interface SiteUserOption {
  id: number;
  name: string;
  role: string;
}

export interface SiteRecord {
  id: string;
  siteName: string;
  address: string;
  defaultPicUserId: number | null;
  picName: string;
  status: SiteStatus;
  incompleteReason: string;
  updatedAt: string;
}
