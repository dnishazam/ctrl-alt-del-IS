import { FolderOpen, LayoutDashboard, type LucideIcon, MapPin, Truck, Users, Wrench } from "lucide-react";

export type NavBadge = "new" | "updated" | "soon";

export interface NavSubItem {
  id: string;
  title: string;
  url: string;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
}

interface NavItemBase {
  id: string;
  title: string;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
}

export interface NavMainLinkItem extends NavItemBase {
  url: string;
  subItems?: never;
}

export interface NavMainParentItem extends NavItemBase {
  subItems: NavSubItem[];
}

export type NavMainItem = NavMainLinkItem | NavMainParentItem;

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "Overview",
    items: [
      {
        id: "default",
        title: "Dashboard",
        url: "/",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: 2,
    label: "Tool Audit & Field Ops",
    items: [
      {
        id: "tools",
        title: "Tools",
        url: "/tools",
        icon: Wrench,
      },
      {
        id: "outstation",
        title: "Outstation Dispatch",
        url: "/outstation",
        icon: Truck,
      },
      {
        id: "sites",
        title: "Sites",
        url: "/sites",
        icon: MapPin,
      },
      {
        id: "file-manager",
        title: "File Manager",
        url: "/file-manager",
        icon: FolderOpen,
      },
      {
        id: "users",
        title: "Users",
        url: "/users",
        icon: Users,
      },
    ],
  },
];