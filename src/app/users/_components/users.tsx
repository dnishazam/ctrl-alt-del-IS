"use client";
import * as React from "react";

import {
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type PaginationState,
  type SortingState,
  useTable,
} from "@tanstack/react-table";
import { FolderPlus, Plus, Search } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { dataTableFeatures } from "@/lib/data-table-features";

import { assignUserTeamAction, createTeamAction, createUserAction, deleteUserAction } from "../actions";
import { type DbUserRole, roleFilterOptions, type TeamOption, type UserRow } from "./data";
import { createUsersColumns } from "./users-columns";
import { UsersTable } from "./users-table";

export function Users({
  users: initialUsers,
  teams: initialTeams,
  currentUserEmail,
}: {
  users: UserRow[];
  teams: TeamOption[];
  currentUserEmail?: string;
}) {
  const [users, setUsers] = React.useState<UserRow[]>(initialUsers);
  const [teams, setTeams] = React.useState<TeamOption[]>(initialTeams);

  // Add User state
  const [addingUser, setAddingUser] = React.useState(false);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState<DbUserRole>("technician");
  const [selectedTeamId, setSelectedTeamId] = React.useState<string>("none");
  const [savingUser, setSavingUser] = React.useState(false);

  // Create Team state
  const [creatingTeam, setCreatingTeam] = React.useState(false);
  const [newTeamName, setNewTeamName] = React.useState("");
  const [savingTeam, setSavingTeam] = React.useState(false);

  // Assign Team popup state
  const [userToAssignTeam, setUserToAssignTeam] = React.useState<UserRow | null>(null);
  const [assignTeamId, setAssignTeamId] = React.useState<string>("none");
  const [assigningTeam, setAssigningTeam] = React.useState(false);

  // Delete popup state
  const [userToDelete, setUserToDelete] = React.useState<UserRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const [rowSelection, setRowSelection] = React.useState({});
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "joinedDate", desc: true }]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<ColumnVisibilityState>({
    search: false,
  });
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  React.useEffect(() => {
    setUsers(initialUsers);
  }, [initialUsers]);

  React.useEffect(() => {
    setTeams(initialTeams);
  }, [initialTeams]);

  const handleDeleteRequest = React.useCallback((user: UserRow) => {
    setUserToDelete(user);
  }, []);

  const handleAssignTeamRequest = React.useCallback((user: UserRow) => {
    setUserToAssignTeam(user);
    setAssignTeamId(user.teamId ?? "none");
  }, []);

  const columns = React.useMemo(
    () =>
      createUsersColumns({
        onDeleteRequest: handleDeleteRequest,
        onAssignTeamRequest: handleAssignTeamRequest,
        currentUserEmail,
      }),
    [handleDeleteRequest, handleAssignTeamRequest, currentUserEmail],
  );

  const table = useTable({
    features: dataTableFeatures,
    data: users,
    columns,
    state: {
      rowSelection,
      sorting,
      columnFilters,
      columnVisibility,
      pagination,
    },
    getRowId: (row) => row.email,
    autoResetPageIndex: false,
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
  });

  const searchQuery = (table.getColumn("search")?.getFilterValue() as string | undefined) ?? "";
  const roleFilter = (table.getColumn("role")?.getFilterValue() as string | undefined) ?? roleFilterOptions[0];
  const teamFilter = (table.getColumn("team")?.getFilterValue() as string | undefined) ?? "All";
  const selectedCount = table.getFilteredSelectedRowModel().rows.length;

  function setColumnSelectFilter(columnId: string, value: string) {
    table.getColumn(columnId)?.setFilterValue(value === "All" ? undefined : value);
    table.setPageIndex(0);
  }

  async function handleCreateTeam(event: React.FormEvent) {
    event.preventDefault();
    setSavingTeam(true);
    const res = await createTeamAction(newTeamName);
    setSavingTeam(false);

    if (!res.ok) {
      toast.error(res.error);
      return;
    }

    setTeams((prev) => (prev.some((t) => t.id === res.team.id) ? prev : [...prev, res.team]));
    setSelectedTeamId(res.team.id);
    setNewTeamName("");
    setCreatingTeam(false);
    toast.success(`Team "${res.team.name}" created.`);
  }

  async function handleAddUser(event: React.FormEvent) {
    event.preventDefault();
    setSavingUser(true);
    const res = await createUserAction({
      name,
      email,
      role,
      teamId: selectedTeamId === "none" ? null : selectedTeamId,
    });
    setSavingUser(false);

    if (!res.ok) {
      toast.error(res.error);
      return;
    }

    setUsers((prev) => [res.user, ...prev]);
    setName("");
    setEmail("");
    setRole("technician");
    setSelectedTeamId("none");
    setAddingUser(false);
    toast.success(`Added ${res.user.name}.`);
  }

  async function handleConfirmAssignTeam() {
    if (!userToAssignTeam) return;
    setAssigningTeam(true);
    const res = await assignUserTeamAction({
      userId: userToAssignTeam.id,
      teamId: assignTeamId === "none" ? null : assignTeamId,
    });
    setAssigningTeam(false);

    if (!res.ok) {
      toast.error(res.error);
      return;
    }

    setUsers((prev) =>
      prev.map((u) => (u.id === userToAssignTeam.id ? { ...u, teamId: res.teamId, team: res.teamName } : u)),
    );
    toast.success(`Assigned ${userToAssignTeam.name} to ${res.teamName}.`);
    setUserToAssignTeam(null);
  }

  async function handleConfirmDelete() {
    if (!userToDelete) return;
    setDeleting(true);
    const res = await deleteUserAction(userToDelete.id);
    setDeleting(false);

    if (!res.ok) {
      toast.error(res.error);
      return;
    }

    setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
    toast.success(`Deleted ${userToDelete.name}.`);
    setUserToDelete(null);
  }

  return (
    <>
      <Card>
        <CardHeader className="border-b has-data-[slot=card-action]:grid-cols-1 md:has-data-[slot=card-action]:grid-cols-[1fr_auto]">
          <CardTitle className="text-xl leading-none">Users</CardTitle>
          <CardDescription className="max-w-sm leading-snug">
            Technicians and site supervisors, organized and assigned by team.
          </CardDescription>
          <CardAction className="col-start-1 row-start-auto flex w-full flex-wrap justify-start gap-2 justify-self-stretch md:col-start-2 md:row-span-2 md:row-start-1 md:w-auto md:flex-nowrap md:justify-end md:justify-self-end">
            <InputGroup className="h-7 w-full md:w-64">
              <InputGroupAddon align="inline-start">
                <Search className="size-3.5" />
              </InputGroupAddon>
              <InputGroupInput
                className="h-7"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(event) => {
                  table.getColumn("search")?.setFilterValue(event.target.value || undefined);
                  table.setPageIndex(0);
                }}
              />
              <InputGroupAddon align="inline-end">
                <Kbd className="h-4 text-[10px]">⌘K</Kbd>
              </InputGroupAddon>
            </InputGroup>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCreatingTeam((prev) => !prev);
                setAddingUser(false);
              }}
            >
              <FolderPlus /> {creatingTeam ? "Close" : "New Team"}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setAddingUser((prev) => !prev);
                setCreatingTeam(false);
              }}
            >
              <Plus /> {addingUser ? "Close" : "Add User"}
            </Button>
          </CardAction>
        </CardHeader>

        {creatingTeam && (
          <form
            onSubmit={handleCreateTeam}
            className="bg-muted/30 flex flex-wrap items-center gap-3 border-b px-4 py-3"
          >
            <Input
              className="max-w-xs"
              placeholder="New team name (e.g. Northern Field)"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              required
            />
            <Button type="submit" size="sm" disabled={savingTeam}>
              {savingTeam ? "Creating..." : "Create Team"}
            </Button>
          </form>
        )}

        {addingUser && (
          <form
            onSubmit={handleAddUser}
            className="bg-muted/30 grid gap-3 border-b px-4 py-3 md:grid-cols-[1fr_1fr_170px_180px_auto] md:items-end"
          >
            <Input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
            <Input
              type="email"
              placeholder="email@company.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Select value={role} onValueChange={(v) => setRole(v as DbUserRole)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="technician">Technician</SelectItem>
                  <SelectItem value="site_supervisor">Site Supervisor</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            <Select value={selectedTeamId} onValueChange={setSelectedTeamId}>
              <SelectTrigger>
                <SelectValue placeholder="Assign team" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="none">Unassigned</SelectItem>
                  {teams.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <Button type="submit" size="sm" disabled={savingUser}>
              {savingUser ? "Saving..." : "Save User"}
            </Button>
          </form>
        )}

        <CardContent className="flex flex-col gap-4 px-0">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4">
            <div className="flex flex-wrap items-center gap-3">
              <Select value={roleFilter} onValueChange={(value) => setColumnSelectFilter("role", value)}>
                <SelectTrigger size="sm">
                  <span className="text-muted-foreground">Role:</span>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper" align="start">
                  <SelectGroup>
                    {roleFilterOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Select value={teamFilter} onValueChange={(value) => setColumnSelectFilter("team", value)}>
                <SelectTrigger size="sm">
                  <span className="text-muted-foreground">Team:</span>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper" align="start">
                  <SelectGroup>
                    <SelectItem value="All">All</SelectItem>
                    <SelectItem value="Unassigned">Unassigned</SelectItem>
                    {teams.map((t) => (
                      <SelectItem key={t.id} value={t.name}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 px-4">
            <div className="text-muted-foreground text-sm tabular-nums">{selectedCount} selected</div>
          </div>

          <UsersTable table={table} />
        </CardContent>
      </Card>

      {/* Assign Team Popup */}
      <AlertDialog
        open={Boolean(userToAssignTeam)}
        onOpenChange={(open) => {
          if (!open && !assigningTeam) setUserToAssignTeam(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Assign team</AlertDialogTitle>
            <AlertDialogDescription>
              Select a team for <span className="text-foreground font-medium">{userToAssignTeam?.name}</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <Select value={assignTeamId} onValueChange={setAssignTeamId}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="none">Unassigned</SelectItem>
                  {teams.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={assigningTeam}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={assigningTeam}
              onClick={(e) => {
                e.preventDefault();
                void handleConfirmAssignTeam();
              }}
            >
              {assigningTeam ? "Assigning..." : "Save Assignment"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete User Popup */}
      <AlertDialog
        open={Boolean(userToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) setUserToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete user</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <span className="text-foreground font-medium">{userToDelete?.name}</span>{" "}
              ({userToDelete?.email})? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(e) => {
                e.preventDefault();
                void handleConfirmDelete();
              }}
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
