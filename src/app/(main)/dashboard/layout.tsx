import type { CSSProperties, ReactNode } from "react";

import { cookies } from "next/headers";

import { cn } from "cn";
import type { RowDataPacket } from "mysql2";

import { AppSidebar } from "@/app/(main)/dashboard/_components/sidebar/app-sidebar";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { db } from "@/lib/db";
import { getPreference } from "@/server/server-actions";

import { AccountSwitcher, type LoggedInUser } from "./_components/header/account-switcher";
import { LayoutControls } from "./_components/header/layout-controls";
import { type DbSearchEntry, SearchDialog } from "./_components/header/search-dialog";
import { ThemeSwitcher } from "./_components/header/theme-switcher";

interface DbHeaderUserRow extends RowDataPacket {
  id: number | string;
  name: string;
  email: string;
  role?: string | null;
  team_name?: string | null;
}

interface DbToolSearchRow extends RowDataPacket {
  id: number | string;
  name: string;
  tool_code?: string | null;
  status?: string | null;
}

interface DbSimpleNameRow extends RowDataPacket {
  id: number | string;
  name: string;
}

async function getHeaderDbData(sessionUserId?: string, sessionUserEmail?: string) {
  let currentUser: LoggedInUser | null = null;
  const dbEntries: DbSearchEntry[] = [];

  try {
    if (sessionUserId || sessionUserEmail) {
      const whereClause = sessionUserId ? "WHERE u.id = ? LIMIT 1" : "WHERE LOWER(u.email) = LOWER(?) LIMIT 1";
      const paramValue = sessionUserId ? Number(sessionUserId) : sessionUserEmail!.trim().toLowerCase();

      if (!sessionUserId || Number.isFinite(paramValue)) {
        const [authRows] = await db.query<DbHeaderUserRow[]>(
          `
            SELECT u.id, u.name, u.email, u.role, t.name AS team_name
            FROM users u
            LEFT JOIN teams t ON t.id = u.team_id
            ${whereClause}
          `,
          [paramValue],
        );

        const row = authRows[0];
        if (row) {
          currentUser = {
            id: String(row.id),
            name: String(row.name),
            email: String(row.email),
            avatar: "",
            role: String(row.role ?? "technician"),
            teamName: row.team_name ? String(row.team_name) : null,
          };
        }
      }
    }
  } catch {
    currentUser = null;
  }

  try {
    const [userRows] = await db.query<DbHeaderUserRow[]>(`
      SELECT id, name, email, role
      FROM users
      ORDER BY id ASC
    `);

    for (const row of userRows) {
      dbEntries.push({
        id: String(row.id),
        group: "Users",
        label: String(row.name),
        sublabel: String(row.role ?? "technician").replaceAll("_", " "),
        url: "/dashboard/users",
      });
    }
  } catch {
    // Ignore if users query fails
  }

  try {
    const [toolRows] = await db.query<DbToolSearchRow[]>(`
      SELECT id, name, tool_code, status
      FROM tools
      ORDER BY id DESC
      LIMIT 30
    `);

    for (const row of toolRows) {
      dbEntries.push({
        id: String(row.id),
        group: "Tools",
        label: String(row.name),
        sublabel: row.tool_code ? String(row.tool_code) : String(row.status ?? ""),
        url: "/dashboard/products",
      });
    }
  } catch {
    // Ignore if tools table isn't ready
  }

  try {
    const [categoryRows] = await db.query<DbSimpleNameRow[]>(`
      SELECT id, name
      FROM tool_categories
      ORDER BY name ASC
    `);

    for (const row of categoryRows) {
      dbEntries.push({
        id: String(row.id),
        group: "Categories",
        label: String(row.name),
        url: "/dashboard/products",
      });
    }
  } catch {
    // Ignore if tool_categories table isn't ready
  }

  try {
    const [teamRows] = await db.query<DbSimpleNameRow[]>(`
      SELECT id, name
      FROM teams
      ORDER BY name ASC
    `);

    for (const row of teamRows) {
      dbEntries.push({
        id: String(row.id),
        group: "Teams",
        label: String(row.name),
        url: "/dashboard/users",
      });
    }
  } catch {
    // Ignore if teams table isn't ready
  }

  return { currentUser, dbEntries };
}

export default async function Layout({ children }: Readonly<{ children: ReactNode }>) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";
  const sessionUserId = cookieStore.get("session_user_id")?.value;
  const sessionUserEmail = cookieStore.get("session_user_email")?.value;

  const [[variant, collapsible], { currentUser, dbEntries }] = await Promise.all([
    Promise.all([getPreference("sidebar_variant"), getPreference("sidebar_collapsible")]),
    getHeaderDbData(sessionUserId, sessionUserEmail),
  ]);

  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 68)",
        } as CSSProperties
      }
    >
      <AppSidebar variant={variant} collapsible={collapsible} />
      <SidebarInset
        className={cn(
          "[html[data-content-layout=centered]_&>*]:mx-auto",
          "[html[data-content-layout=centered]_&>*]:w-full",
          "[html[data-content-layout=centered]_&>*]:max-w-screen-2xl",
          "peer-data-[variant=inset]:border",
          "[--dashboard-header-height:--spacing(12)]",
          "min-w-0 overflow-x-clip",
        )}
      >
        <header
          className={cn(
            "flex h-12 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12",
            "[html[data-navbar-style=sticky]_&]:bg-background/50 [html[data-navbar-style=sticky]_&]:sticky [html[data-navbar-style=sticky]_&]:top-0 [html[data-navbar-style=sticky]_&]:z-50 [html[data-navbar-style=sticky]_&]:overflow-hidden [html[data-navbar-style=sticky]_&]:rounded-t-[inherit] [html[data-navbar-style=sticky]_&]:backdrop-blur-md",
          )}
        >
          <div className="flex w-full items-center justify-between px-4 lg:px-6">
            <div className="flex items-center gap-1 lg:gap-2">
              <SidebarTrigger className="-ml-1" />
              <Separator
                orientation="vertical"
                className="mx-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center"
              />
              <SearchDialog dbEntries={dbEntries} />
            </div>
            <div className="flex items-center gap-2">
              <LayoutControls />
              <ThemeSwitcher />
              <AccountSwitcher currentUser={currentUser} />
            </div>
          </div>
        </header>
        <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden p-4 has-data-[content-padding=false]:p-0 md:p-6 md:has-data-[content-padding=false]:p-0">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
