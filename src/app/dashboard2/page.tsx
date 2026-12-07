import type { RowDataPacket } from "mysql2/promise";

import { db } from "@/lib/db";

import { AnalyticsKpiStrip } from "./_components/dashboard-kpi-strip";
import { AnalyticsToolbar } from "./_components/dashboard-toolbar";
import { RealtimeVisitors } from "./_components/realtime-visitors";
import { TopPages } from "./_components/top-pages";
import { TopTrafficSources } from "./_components/top-traffic-sources";
import { TrafficQuality } from "./_components/traffic-quality";

export const dynamic = "force-dynamic";

interface KpiQueryRow extends RowDataPacket {
  total_tools: number;
  available_units: number;
  on_outstation_units: number;
  active_trips: number;
  missing_or_damaged_units: number;
  maintenance_units: number;
}

interface TopToolQueryRow extends RowDataPacket {
  id: number;
  tool: string;
  trips: number;
  available_qty: number;
  total_qty: number;
  missing_qty: number;
}

interface CategoryQueryRow extends RowDataPacket {
  name: string;
  count: number;
}

interface LocationQueryRow extends RowDataPacket {
  name: string;
  count: number;
}

interface PicQueryRow extends RowDataPacket {
  name: string;
  count: number;
}

interface SiteActivityRow extends RowDataPacket {
  code: string;
  site: string;
  count: number;
}

interface AuditLogTrendRow extends RowDataPacket {
  day_label: string;
  issue_count: number;
  total_events: number;
}

export default async function Page() {
  const [kpiRows] = await db.query<KpiQueryRow[]>(`
    SELECT
      COALESCE(SUM(total_qty), 0) AS total_tools,
      COALESCE(SUM(available_qty), 0) AS available_units,
      COALESCE(SUM(CASE WHEN status IN ('on_outstation', 'partial_out') THEN GREATEST(total_qty - available_qty, 0) ELSE 0 END), 0) AS on_outstation_units,
      (SELECT COUNT(*) FROM outstation_dispatches WHERE status IN ('checked_out', 'partially_returned', 'overdue')) AS active_trips,
      COALESCE(SUM(CASE WHEN status = 'missing' OR \`condition\` = 'damaged' THEN total_qty ELSE 0 END), 0) AS missing_or_damaged_units,
      COALESCE(SUM(CASE WHEN status = 'maintenance' THEN total_qty ELSE 0 END), 0) AS maintenance_units
    FROM tools
  `);

  const [topToolsRows] = await db.query<TopToolQueryRow[]>(`
    SELECT
      t.id,
      t.name AS tool,
      COUNT(di.id) AS trips,
      t.available_qty,
      t.total_qty,
      COALESCE(SUM(di.qty_missing), 0) AS missing_qty
    FROM tools t
    LEFT JOIN dispatch_items di ON di.tool_id = t.id
    GROUP BY t.id, t.name, t.available_qty, t.total_qty
    ORDER BY trips DESC, t.id ASC
    LIMIT 5
  `);

  const [categoryRows] = await db.query<CategoryQueryRow[]>(`
    SELECT
      tc.name,
      COALESCE(SUM(t.total_qty), 0) AS count
    FROM tool_categories tc
    LEFT JOIN tools t ON t.category_id = tc.id
    GROUP BY tc.id, tc.name
    ORDER BY count DESC
    LIMIT 5
  `);

  const [locationRows] = await db.query<LocationQueryRow[]>(`
    SELECT
      COALESCE(storage_location, 'Main Store') AS name,
      COALESCE(SUM(total_qty), 0) AS count
    FROM tools
    GROUP BY storage_location
    ORDER BY count DESC
    LIMIT 5
  `);

  const [picRows] = await db.query<PicQueryRow[]>(`
    SELECT
      u.name,
      COALESCE(SUM(di.qty_out - di.qty_returned), 0) AS count
    FROM users u
    LEFT JOIN outstation_dispatches od ON od.pic_user_id = u.id AND od.status IN ('checked_out', 'partially_returned', 'overdue')
    LEFT JOIN dispatch_items di ON di.dispatch_id = od.id
    GROUP BY u.id, u.name
    ORDER BY count DESC
    LIMIT 5
  `);

  const [siteRows] = await db.query<SiteActivityRow[]>(`
    SELECT
      UPPER(LEFT(REGEXP_REPLACE(od.destination, '[^A-Za-z]', ''), 4)) AS code,
      od.destination AS site,
      COALESCE(SUM(di.qty_out - di.qty_returned), 0) AS count
    FROM outstation_dispatches od
    LEFT JOIN dispatch_items di ON di.dispatch_id = od.id
    WHERE od.status IN ('checked_out', 'partially_returned', 'overdue')
    GROUP BY od.id, od.destination
    ORDER BY count DESC
    LIMIT 4
  `);

  const [auditTrendRows] = await db.query<AuditLogTrendRow[]>(`
    SELECT
      DATE_FORMAT(created_at, '%b %d') AS day_label,
      SUM(CASE WHEN action IN ('return_damaged', 'reported_missing') THEN 1 ELSE 0 END) AS issue_count,
      COUNT(*) AS total_events
    FROM audit_logs
    GROUP BY DATE(created_at), DATE_FORMAT(created_at, '%b %d')
    ORDER BY DATE(created_at) ASC
    LIMIT 14
  `);

  const kpi = kpiRows[0] ?? {
    total_tools: 0,
    available_units: 0,
    on_outstation_units: 0,
    active_trips: 0,
    missing_or_damaged_units: 0,
    maintenance_units: 0,
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-medium">Inventory & Outstation Audit</h1>
        <AnalyticsToolbar />
      </div>

      <AnalyticsKpiStrip
        totalTools={Number(kpi.total_tools)}
        availableUnits={Number(kpi.available_units)}
        onOutstationUnits={Number(kpi.on_outstation_units)}
        activeTrips={Number(kpi.active_trips)}
        missingOrDamagedUnits={Number(kpi.missing_or_damaged_units)}
        maintenanceUnits={Number(kpi.maintenance_units)}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <RealtimeVisitors
          onOutstationUnits={Number(kpi.on_outstation_units)}
          activeTrips={Number(kpi.active_trips)}
          sites={siteRows.map((s) => ({
            code: s.code || "SITE",
            site: s.site,
            count: Number(s.count),
          }))}
        />

        <TopPages
          items={topToolsRows.map((row) => ({
            id: row.id,
            tool: row.tool,
            trips: String(row.trips),
            avail: `${row.available_qty}/${row.total_qty}`,
            missing: String(row.missing_qty),
          }))}
        />

        <TopTrafficSources
          categories={categoryRows.map((c) => ({
            name: c.name,
            count: Number(c.count),
            label: String(c.count),
          }))}
          locations={locationRows.map((l) => ({
            name: l.name,
            count: Number(l.count),
            label: String(l.count),
          }))}
          pics={picRows.map((p) => ({
            name: p.name,
            count: Number(p.count),
            label: String(p.count),
          }))}
        />
      </div>

      <TrafficQuality
        series={auditTrendRows.map((r, idx) => ({
          label: r.day_label,
          issueCount: Number(r.issue_count),
          totalEvents: Number(r.total_events),
          index: idx + 1,
        }))}
      />
    </div>
  );
}
