"use client";

import * as React from "react";

import { AlertCircle, CheckCircle2, Plus } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { createSiteAction, updateSiteStatusAction } from "../actions";
import type { SiteRecord, SiteStatus, SiteUserOption } from "./data";

export function SitesClient({ initialSites, users }: { initialSites: SiteRecord[]; users: SiteUserOption[] }) {
  const [sites, setSites] = React.useState<SiteRecord[]>(initialSites);

  // Add Site form state
  const [siteName, setSiteName] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [picId, setPicId] = React.useState<string>(users[0] ? String(users[0].id) : "");
  const [status, setStatus] = React.useState<SiteStatus>("complete");
  const [reason, setReason] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  // Inline status update state per row
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editStatus, setEditStatus] = React.useState<SiteStatus>("complete");
  const [editReason, setEditReason] = React.useState("");
  const [editError, setEditError] = React.useState<string | null>(null);
  const [savingRow, setSavingRow] = React.useState(false);

  async function handleAddSite(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!siteName.trim()) {
      setFormError("Site name is required.");
      return;
    }
    if (status === "incomplete" && !reason.trim()) {
      setFormError("Reason is required when status is Incomplete.");
      return;
    }

    setSubmitting(true);
    const res = await createSiteAction({
      siteName,
      address,
      defaultPicUserId: picId ? Number(picId) : null,
      status,
      incompleteReason: reason,
    });
    setSubmitting(false);

    if (!res.ok) {
      setFormError(res.error);
      toast.error(res.error);
      return;
    }

    setSites((prev) => [res.site, ...prev]);
    setSiteName("");
    setAddress("");
    setReason("");
    setStatus("complete");
    toast.success(`Site "${res.site.siteName}" added.`);
  }

  function startEditStatus(site: SiteRecord) {
    setEditingId(site.id);
    setEditStatus(site.status);
    setEditReason(site.incompleteReason);
    setEditError(null);
  }

  async function handleSaveRowStatus(siteId: string) {
    setEditError(null);
    if (editStatus === "incomplete" && !editReason.trim()) {
      setEditError("Must enter a reason for Incomplete.");
      return;
    }

    setSavingRow(true);
    const res = await updateSiteStatusAction({
      id: siteId,
      status: editStatus,
      incompleteReason: editReason,
    });
    setSavingRow(false);

    if (!res.ok) {
      setEditError(res.error);
      toast.error(res.error);
      return;
    }

    setSites((prev) =>
      prev.map((s) =>
        s.id === siteId
          ? {
              ...s,
              status: editStatus,
              incompleteReason: editStatus === "incomplete" ? editReason.trim() : "",
            }
          : s,
      ),
    );
    setEditingId(null);
    toast.success("Site status updated.");
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
      <Card>
        <CardHeader>
          <CardTitle>Add Site</CardTitle>
          <CardDescription>Save a site to the database. Incomplete sites require a reason.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddSite} className="flex flex-col gap-4">
            <Field className="gap-1">
              <FieldLabel htmlFor="site-name">Site Name</FieldLabel>
              <Input
                id="site-name"
                placeholder="e.g. Ipoh Telemetry Hub"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
              />
            </Field>

            <Field className="gap-1">
              <FieldLabel htmlFor="site-address">Address / Location</FieldLabel>
              <Input
                id="site-address"
                placeholder="Optional address or notes"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </Field>

            <Field className="gap-1">
              <FieldLabel>Default PIC</FieldLabel>
              <Select value={picId} onValueChange={setPicId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select PIC" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {users.map((u) => (
                      <SelectItem key={u.id} value={String(u.id)}>
                        {u.name} ({u.role})
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field className="gap-1">
              <FieldLabel>Site Status</FieldLabel>
              <Select
                value={status}
                onValueChange={(val) => {
                  const next = val as SiteStatus;
                  setStatus(next);
                  if (next === "complete") {
                    setReason("");
                    setFormError(null);
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="complete">Complete</SelectItem>
                    <SelectItem value="incomplete">Incomplete</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            {status === "incomplete" && (
              <Field className="gap-1">
                <FieldLabel htmlFor="incomplete-reason">
                  Reason why Incomplete <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="incomplete-reason"
                  placeholder="e.g. Pending power supply / site access not ready"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </Field>
            )}

            {formError && <FieldError>{formError}</FieldError>}

            <Button type="submit" disabled={submitting} className="mt-1 w-full">
              <Plus data-icon="inline-start" />
              {submitting ? "Saving..." : "Add Site"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Sites ({sites.length})</CardTitle>
          <CardDescription>View site readiness status and update status/reason directly.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Site</TableHead>
                <TableHead>PIC</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Incomplete Reason</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sites.map((site) => {
                const isEditing = editingId === site.id;

                return (
                  <TableRow key={site.id}>
                    <TableCell>
                      <div className="font-medium">{site.siteName}</div>
                      {site.address && <div className="text-muted-foreground text-xs">{site.address}</div>}
                    </TableCell>
                    <TableCell className="text-sm">{site.picName}</TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Select
                          value={editStatus}
                          onValueChange={(val) => {
                            const next = val as SiteStatus;
                            setEditStatus(next);
                            if (next === "complete") {
                              setEditReason("");
                              setEditError(null);
                            }
                          }}
                        >
                          <SelectTrigger size="sm" className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectItem value="complete">Complete</SelectItem>
                              <SelectItem value="incomplete">Incomplete</SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      ) : site.status === "complete" ? (
                        <Badge variant="default" className="gap-1">
                          <CheckCircle2 className="size-3.5" />
                          Complete
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="gap-1">
                          <AlertCircle className="size-3.5" />
                          Incomplete
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="max-w-xs text-sm">
                      {isEditing ? (
                        <div className="flex flex-col gap-1">
                          <Input
                            placeholder={
                              editStatus === "incomplete" ? "Required reason..." : "Not required for Complete"
                            }
                            disabled={editStatus === "complete"}
                            value={editReason}
                            onChange={(e) => setEditReason(e.target.value)}
                          />
                          {editError && <FieldError>{editError}</FieldError>}
                        </div>
                      ) : site.status === "incomplete" ? (
                        <span>{site.incompleteReason || "—"}</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {isEditing ? (
                        <div className="flex justify-end gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            disabled={savingRow}
                            onClick={() => handleSaveRowStatus(site.id)}
                          >
                            Save
                          </Button>
                          <Button type="button" variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button type="button" variant="outline" size="sm" onClick={() => startEditStatus(site)}>
                          Update Status
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {sites.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-muted-foreground py-8 text-center">
                    No sites in database yet. Add one on the left.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
