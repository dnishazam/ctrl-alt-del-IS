"use server";

import { revalidatePath } from "next/cache";

import type { ResultSetHeader, RowDataPacket } from "mysql2";

import { db } from "@/lib/db";

import type { SiteRecord, SiteStatus } from "././_components/data";

export async function createSiteAction(input: {
  siteName: string;
  address?: string;
  defaultPicUserId?: number | null;
  status: SiteStatus;
  incompleteReason?: string;
}): Promise<{ ok: true; site: SiteRecord } | { ok: false; error: string }> {
  const siteName = input.siteName.trim();
  const address = (input.address ?? "").trim();
  const defaultPicUserId = input.defaultPicUserId ? Number(input.defaultPicUserId) : null;
  const status: SiteStatus = input.status === "incomplete" ? "incomplete" : "complete";
  const reason = (input.incompleteReason ?? "").trim();

  if (!siteName) {
    return { ok: false, error: "Site name is required." };
  }
  if (status === "incomplete" && !reason) {
    return { ok: false, error: "Please provide a reason why the site is Incomplete." };
  }

  try {
    const [result] = await db.query<ResultSetHeader>(
      `
        INSERT INTO sites (
          site_name,
          address,
          default_pic_user_id,
          status,
          incomplete_reason
        ) VALUES (?, ?, ?, ?, ?)
      `,
      [siteName, address || null, defaultPicUserId, status, status === "incomplete" ? reason : null],
    );

    const [rows] = await db.query<RowDataPacket[]>(
      `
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
        WHERE s.id = ?
        LIMIT 1
      `,
      [result.insertId],
    );

    const row = rows[0];
    revalidatePath("/dashboard/sites");
    revalidatePath("/dashboard/outstation");

    return {
      ok: true,
      site: {
        id: String(row.id),
        siteName: String(row.site_name),
        address: row.address ? String(row.address) : "",
        defaultPicUserId: row.default_pic_user_id ? Number(row.default_pic_user_id) : null,
        picName: row.pic_name ? String(row.pic_name) : "Unassigned",
        status: row.status === "incomplete" ? "incomplete" : "complete",
        incompleteReason: row.incomplete_reason ? String(row.incomplete_reason) : "",
        updatedAt: row.updated_at ? String(row.updated_at) : "",
      },
    };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "ER_DUP_ENTRY") {
      return { ok: false, error: "A site with this name already exists." };
    }
    console.error("createSiteAction error:", err);
    return { ok: false, error: "Failed to save site to database." };
  }
}

export async function updateSiteStatusAction(input: {
  id: string;
  status: SiteStatus;
  incompleteReason?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const siteId = Number(input.id);
  const status: SiteStatus = input.status === "incomplete" ? "incomplete" : "complete";
  const reason = (input.incompleteReason ?? "").trim();

  if (!siteId) {
    return { ok: false, error: "Invalid site ID." };
  }
  if (status === "incomplete" && !reason) {
    return { ok: false, error: "Reason is required when marking a site as Incomplete." };
  }

  try {
    await db.query(
      `
        UPDATE sites
        SET status = ?, incomplete_reason = ?
        WHERE id = ?
      `,
      [status, status === "incomplete" ? reason : null, siteId],
    );

    revalidatePath("/dashboard/sites");
    revalidatePath("/dashboard/outstation");
    return { ok: true };
  } catch (err) {
    console.error("updateSiteStatusAction error:", err);
    return { ok: false, error: "Failed to update site status." };
  }
}
