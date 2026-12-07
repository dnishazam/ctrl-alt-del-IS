import type { RowDataPacket } from "mysql2";
import type { Metadata } from "next";

import { db } from "@/lib/db";

import type {
  OutstationDispatchItem,
  OutstationDispatchSummary,
  OutstationSiteOption,
  OutstationToolOption,
  OutstationUserOption,
} from "./_components/data";
import { Outstation } from "./_components/outstation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Outstation Tool Dispatch",
  description: "Tick tools from database inventory, select site and PIC, and record outstation checkout.",
};

interface ToolDbRow extends RowDataPacket {
  id: number | string;
  name: string;
  asset_code: string;
  category_name: string | null;
  available_qty: number;
  total_qty: number;
}

interface UserDbRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface SiteDbRow extends RowDataPacket {
  id: number | string;
  site_name: string;
  address: string | null;
  default_pic_user_id: number | null;
  pic_name: string | null;
  pic_email: string | null;
}

interface DispatchDbRow extends RowDataPacket {
  id: number | string;
  dispatch_code: string;
  project_name: string;
  destination: string;
  pic_user_id: number | null;
  pic_name: string | null;
  approved_by: number | null;
  depart_date: string | Date | null;
  expected_return_date: string | Date | null;
  status: string | null;
  remarks: string | null;
}

interface DispatchItemDbRow extends RowDataPacket {
  id: number | string;
  dispatch_id: number | string;
  tool_id: number | string;
  tool_name: string;
  asset_code: string;
  category_name: string | null;
  qty_out: number;
  available_qty: number;
  audit_notes: string | null;
}

function formatDateInput(val: string | Date | null): string {
  if (!val) return "";
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
}

export default async function Page() {
  const [toolRows] = await db.query<ToolDbRow[]>(`
    SELECT
      t.id,
      t.name,
      t.asset_code,
      c.name AS category_name,
      t.available_qty,
      t.total_qty
    FROM tools t
    LEFT JOIN tool_categories c ON t.category_id = c.id
    ORDER BY t.id ASC
  `);

  const [userRows] = await db.query<UserDbRow[]>(`
    SELECT id, name, email, role
    FROM users
    ORDER BY id ASC
  `);

  let sites: OutstationSiteOption[] = [];
  try {
    const [siteRows] = await db.query<SiteDbRow[]>(`
      SELECT
        s.id,
        s.site_name,
        s.address,
        s.default_pic_user_id,
        u.name AS pic_name,
        u.email AS pic_email
      FROM sites s
      LEFT JOIN users u ON s.default_pic_user_id = u.id
      ORDER BY s.site_name ASC
    `);
    sites = siteRows.map((row) => ({
      id: String(row.id),
      siteName: String(row.site_name),
      address: row.address ? String(row.address) : "",
      defaultPicUserId: row.default_pic_user_id ? Number(row.default_pic_user_id) : null,
      picName: row.pic_name ? String(row.pic_name) : "",
      picEmail: row.pic_email ? String(row.pic_email) : "",
    }));
  } catch {
    const [fallbackRows] = await db.query<RowDataPacket[]>(`
      SELECT DISTINCT destination AS site_name
      FROM outstation_dispatches
      ORDER BY destination ASC
    `);
    sites = fallbackRows.map((row, idx) => ({
      id: `dest-${idx + 1}`,
      siteName: String(row.site_name),
      address: "",
      defaultPicUserId: null,
      picName: "",
      picEmail: "",
    }));
  }

  const [dispatchRows] = await db.query<DispatchDbRow[]>(`
    SELECT
      d.id,
      d.dispatch_code,
      d.project_name,
      d.destination,
      d.pic_user_id,
      u.name AS pic_name,
      d.approved_by,
      d.depart_date,
      d.expected_return_date,
      d.status,
      d.remarks
    FROM outstation_dispatches d
    LEFT JOIN users u ON d.pic_user_id = u.id
    ORDER BY d.id DESC
  `);

  const [dispatchItemRows] = await db.query<DispatchItemDbRow[]>(`
    SELECT
      di.id,
      di.dispatch_id,
      di.tool_id,
      t.name AS tool_name,
      t.asset_code,
      c.name AS category_name,
      di.qty_out,
      t.available_qty,
      di.audit_notes
    FROM dispatch_items di
    INNER JOIN tools t ON di.tool_id = t.id
    LEFT JOIN tool_categories c ON t.category_id = c.id
    ORDER BY di.id ASC
  `);

  const itemsByDispatch = new Map<string, OutstationDispatchItem[]>();
  for (const item of dispatchItemRows) {
    const key = String(item.dispatch_id);
    const list = itemsByDispatch.get(key) ?? [];
    list.push({
      id: String(item.id),
      toolId: String(item.tool_id),
      name: String(item.tool_name),
      assetCode: String(item.asset_code),
      category: String(item.category_name ?? "Uncategorized"),
      quantity: Number(item.qty_out ?? 0),
      availableQty: Number(item.available_qty ?? 0),
      notes: item.audit_notes ? String(item.audit_notes) : undefined,
    });
    itemsByDispatch.set(key, list);
  }

  const dispatches: OutstationDispatchSummary[] = dispatchRows.map((row) => {
    const idStr = String(row.id);
    const items = itemsByDispatch.get(idStr) ?? [];
    const totalQtyOut = items.reduce((sum, i) => sum + i.quantity, 0);

    return {
      id: Number(row.id),
      dispatchCode: String(row.dispatch_code),
      projectName: String(row.project_name),
      destination: String(row.destination),
      picUserId: row.pic_user_id ? Number(row.pic_user_id) : null,
      picName: row.pic_name ? String(row.pic_name) : "Unassigned",
      approvedByUserId: row.approved_by ? Number(row.approved_by) : null,
      departDate: formatDateInput(row.depart_date),
      expectedReturnDate: formatDateInput(row.expected_return_date),
      status: String(row.status ?? "draft"),
      remarks: row.remarks ? String(row.remarks) : "",
      totalQtyOut,
      items,
    };
  });

  const nextSeq = dispatches.length + 1;
  const nextDispatchCode = `OUT-2026-${String(nextSeq).padStart(3, "0")}`;

  const tools: OutstationToolOption[] = toolRows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    assetCode: String(row.asset_code),
    category: String(row.category_name ?? "Uncategorized"),
    availableQty: Number(row.available_qty ?? 0),
    totalQty: Number(row.total_qty ?? row.available_qty ?? 0),
  }));

  const users: OutstationUserOption[] = userRows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    role: String(row.role),
  }));

  return (
    <div className="flex flex-col gap-6">
      <Outstation
        initialTools={tools}
        initialSites={sites}
        initialDispatches={dispatches}
        users={users}
        nextDispatchCode={nextDispatchCode}
      />
    </div>
  );
}