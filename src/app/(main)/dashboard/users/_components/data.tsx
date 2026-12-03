export type DbUserRole = "technician" | "site_supervisor";
export type UserStatus = "Active" | "Pending invite" | "Deactivated" | "Locked" | "Suspended";

export type TeamOption = {
  id: string;
  name: string;
};

const teamValues = ["Field Ops", "Site Supervision"] as const;
export type UserTeam = (typeof teamValues)[number];

export type UserRow = {
  id: string;
  email: string;
  joinedDate: string;
  lastActive: number;
  name: string;
  dbRole: DbUserRole;
  role: string;
  teamId: string | null;
  team: string;
  status?: UserStatus;
  workspace?: string[];
};

export const roleFilterOptions = ["All", "Technician", "Site Supervisor"] as const;

export const filters = {
  role: ["All", "Technician", "Site Supervisor"],
  team: ["All", ...teamValues],
  status: ["All", "Active", "Pending invite", "Deactivated", "Locked", "Suspended"],
  workspace: ["All", "tool_audit_db"],
};

export const statusMeta: Record<UserStatus, { badgeClass: string; dotClass: string }> = {
  Active: {
    badgeClass: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    dotClass: "bg-emerald-500",
  },
  "Pending invite": {
    badgeClass: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    dotClass: "bg-amber-500",
  },
  Deactivated: {
    badgeClass: "border-border bg-muted/50 text-muted-foreground",
    dotClass: "bg-muted-foreground",
  },
  Locked: {
    badgeClass: "border-destructive/20 bg-destructive/10 text-destructive",
    dotClass: "bg-destructive",
  },
  Suspended: {
    badgeClass: "border-orange-500/20 bg-orange-500/10 text-orange-600 dark:text-orange-400",
    dotClass: "bg-orange-500",
  },
};
