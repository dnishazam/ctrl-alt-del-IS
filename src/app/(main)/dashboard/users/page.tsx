import type { Metadata } from "next";

import { db } from "@/lib/db";

import type { DbUserRole, TeamOption, UserRow } from "./_components/data";
import { Users } from "./_components/users";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Users",
  description: "Manage technicians and site supervisors and their team assignments.",
};

interface DbUserRow {
  id: number | string;
  name: string;
  email: string;
  role: string;
  team_id: number | string | null;
  team_name: string | null;
  created_at: string | Date | null;
}

interface DbTeamRow {
  id: number | string;
  name: string;
}

function normalizeDbRole(raw: unknown): DbUserRole {
  return String(raw ?? "").toLowerCase() === "site_supervisor" ? "site_supervisor" : "technician";
}

function mapRoleLabel(role: DbUserRole): string {
  return role === "site_supervisor" ? "Site Supervisor" : "Technician";
}

function formatJoinedDate(raw: string | Date | null | undefined): string {
  const date = raw ? new Date(String(raw)) : new Date();
  if (Number.isNaN(date.getTime())) {
    return "03 Dec 2026, 11:16 PM";
  }
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default async function Page() {
  const [teamRows] = (await db.query(`
    SELECT id, name
    FROM teams
    ORDER BY name ASC
  `)) as [DbTeamRow[], unknown];

  const teams: TeamOption[] = teamRows.map((t) => ({
    id: String(t.id),
    name: String(t.name),
  }));

  const [rows] = (await db.query(`
    SELECT u.id, u.name, u.email, u.role, u.team_id, t.name AS team_name, u.created_at
    FROM users u
    LEFT JOIN teams t ON t.id = u.team_id
    ORDER BY u.id DESC
  `)) as [DbUserRow[], unknown];

  const users: UserRow[] = rows.map((row) => {
    const dbRole = normalizeDbRole(row.role);

    return {
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      dbRole,
      role: mapRoleLabel(dbRole),
      teamId: row.team_id != null ? String(row.team_id) : null,
      team: row.team_name ? String(row.team_name) : "Unassigned",
      joinedDate: formatJoinedDate(row.created_at),
      lastActive: 0,
    };
  });

  const currentUserEmail = process.env.CURRENT_USER_EMAIL ?? users[0]?.email ?? "";

  return <Users users={users} teams={teams} currentUserEmail={currentUserEmail} />;
}
