import type { RowDataPacket } from "mysql2";
import type { Metadata } from "next";

import { db } from "@/lib/db";

import type { SiteRecord, SiteUserOption } from "./_components/data";
import { SitesClient } from "./_components/sites-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sites",
  description: "Manage outstation sites, completion status, and reasons for incomplete sites.",
};

interface SiteRow extends RowDataPacket {
  id: number | string;
  site_name: string;
  address: string | null;
  default_pic_user_id: number | null;
  pic_name: string | null;
  status: string | null;
  incomplete_reason: string | null;
  updated_at: string | Date | null;
}

interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  role: string;
}

export default async function Page() {
  const [siteRows] = await db.query<SiteRow[]>(`
    SELECT
      s.id,
      s.site_name,
      s.address,
      s.default_pic_user_id,
      u.name AS pic_name,
      s.status,
      s.incomplete_reason,
      s.updated_at
    FROM sites s
    LEFT JOIN users u ON s.default_pic_user_id = u.id
    ORDER BY s.id DESC
  `);

  const [userRows] = await db.query<UserRow[]>(`
    SELECT id, name, role
    FROM users
    ORDER BY id ASC
  `);

  const sites: SiteRecord[] = siteRows.map((row) => ({
    id: String(row.id),
    siteName: String(row.site_name),
    address: row.address ? String(row.address) : "",
    defaultPicUserId: row.default_pic_user_id ? Number(row.default_pic_user_id) : null,
    picName: row.pic_name ? String(row.pic_name) : "Unassigned",
    status: row.status === "incomplete" ? "incomplete" : "complete",
    incompleteReason: row.incomplete_reason ? String(row.incomplete_reason) : "",
    updatedAt: row.updated_at ? String(row.updated_at) : "",
  }));

  const users: SiteUserOption[] = userRows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    role: String(row.role),
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl leading-none font-medium tracking-tight">Sites</h1>
        <p className="text-muted-foreground text-sm">
          Add sites and track whether each site is Complete or Incomplete with a required reason.
        </p>
      </div>

      <SitesClient initialSites={sites} users={users} />
    </div>
  );
}
