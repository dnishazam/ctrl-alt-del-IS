export type SiteStatus = "complete" | "incomplete";

export interface SiteUserOption {
  id: number;
  name: string;
  role: string;
}

export interface SiteProblem {
  id?: string;
  problemTitle: string;
  reason: string;
  imageUrl: string;
}

export interface SiteRecord {
  id: string;
  siteName: string;
  address: string;
  defaultPicUserId: number | null;
  picName: string;
  status: SiteStatus;
  incompleteReason: string;
  problemTitle: string;
  problemImageUrl: string;
  problems: SiteProblem[];
  updatedAt: string;
}