"use client";

import * as React from "react";

import { AlertCircle, CheckCircle2, FileText, Plus, Printer, Trash2, X } from "lucide-react";
import { createPortal } from "react-dom";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getCompanyNameAction } from "@/server/company-actions";

import { createSiteAction, updateSiteStatusAction } from "../actions";
import type { SiteProblem, SiteRecord, SiteStatus, SiteUserOption } from "./data";

const SITE_PAPER_WIDTH = 794;
const SITE_PAPER_MIN_HEIGHT = 1123;

interface DraftProblem {
  localId: string;
  problemTitle: string;
  reason: string;
  existingImageUrl: string;
  file: File | null;
  previewUrl: string;
}

function formatLastUpdated(raw?: string | null): string {
  if (!raw) return "—";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return String(raw);
  return parsed.toLocaleString("en-MY", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function createEmptyDraftProblem(existing?: SiteProblem): DraftProblem {
  return {
    localId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    problemTitle: existing?.problemTitle ?? "",
    reason: existing?.reason ?? "",
    existingImageUrl: existing?.imageUrl ?? "",
    file: null,
    previewUrl: "",
  };
}

function getSiteProblemsList(site: SiteRecord): SiteProblem[] {
  if (site.problems && site.problems.length > 0) {
    return site.problems;
  }
  if (site.status === "incomplete" && (site.problemTitle || site.incompleteReason || site.problemImageUrl)) {
    return [
      {
        problemTitle: site.problemTitle || "Untitled Problem",
        reason: site.incompleteReason || "",
        imageUrl: site.problemImageUrl || "",
      },
    ];
  }
  return [];
}

function SiteAuditPaper({
  records,
  reportTitle,
  generatedAt,
  companyName,
  forPrint = false,
}: {
  records: SiteRecord[];
  reportTitle: string;
  generatedAt: string;
  companyName: string;
  forPrint?: boolean;
}) {
  return (
    <div
      style={
        forPrint
          ? { width: "100%", minHeight: `${SITE_PAPER_MIN_HEIGHT}px` }
          : { width: `${SITE_PAPER_WIDTH}px`, minHeight: `${SITE_PAPER_MIN_HEIGHT}px` }
      }
      className="relative overflow-hidden bg-white p-10 text-stone-900 shadow-md print:shadow-none"
    >
      {/* Centered Big Watermark */}
      <div
        aria-hidden="true"
        className={`pointer-events-none z-20 overflow-hidden select-none ${
          forPrint ? "fixed inset-0" : "absolute inset-0"
        }`}
      >
        <span className="absolute top-1/2 left-1/2 w-[90%] -translate-x-1/2 -translate-y-1/2 -rotate-[30deg] text-center text-7xl leading-tight font-black tracking-[0.2em] break-words uppercase text-stone-900 opacity-[0.08] print:opacity-[0.1]">
          {companyName}
        </span>
      </div>

      <div className="relative z-10">
        <div className="flex items-start justify-between border-b-2 border-stone-900 pb-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-stone-500 uppercase">
              {companyName} · Site Audit &amp; Readiness
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-stone-900">{reportTitle}</h2>
            <p className="mt-1 text-xs text-stone-600">Generated: {generatedAt}</p>
          </div>
          <div className="text-right text-xs text-stone-600">
            <div className="font-semibold text-stone-900">Total Sites: {records.length}</div>
            <div>
              Incomplete: {records.filter((r) => r.status === "incomplete").length} · Complete:{" "}
              {records.filter((r) => r.status === "complete").length}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-5">
          {records.length === 0 ? (
            <p className="py-12 text-center text-sm text-stone-500">No site records available for this report.</p>
          ) : (
            records.map((site, index) => {
              const isComplete = site.status === "complete";
              const problems = getSiteProblemsList(site);

              return (
                <div key={site.id} className="break-inside-avoid rounded-lg border border-stone-300 p-4">
                  <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-3">
                    <div>
                      <div className="text-xs font-medium text-stone-500">#{index + 1}</div>
                      <h3 className="text-base font-bold text-stone-900">{site.siteName}</h3>
                      <p className="text-xs text-stone-600">{site.address || "No address provided"}</p>
                      <p className="mt-1 text-xs text-stone-700">
                        <span className="font-semibold">PIC:</span> {site.picName}
                      </p>
                      <p className="mt-0.5 text-xs text-stone-500">
                        <span className="font-semibold text-stone-700">Last Updated:</span>{" "}
                        {formatLastUpdated(site.updatedAt)}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ${
                        isComplete ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                      }`}
                    >
                      {isComplete ? "Complete" : `Incomplete (${problems.length || 1})`}
                    </span>
                  </div>

                  {!isComplete ? (
                    <div className="mt-3 flex flex-col gap-3">
                      {problems.map((prob, pIdx) => (
                        <div
                          key={prob.id ?? `${site.id}-p-${pIdx}`}
                          className="rounded border border-stone-200 bg-stone-50/80 p-3 text-sm"
                        >
                          <div className="text-xs font-semibold text-stone-500 uppercase">Problem #{pIdx + 1}</div>
                          <div className="mt-0.5 font-semibold text-red-700">
                            {prob.problemTitle || "Untitled Problem"}
                          </div>
                          <div className="mt-1 text-stone-700">
                            <span className="font-medium text-stone-800">Reason: </span>
                            {prob.reason || "—"}
                          </div>
                          {prob.imageUrl ? (
                            <div className="mt-2">
                              <img
                                src={prob.imageUrl}
                                alt={prob.problemTitle || site.siteName}
                                className="max-h-56 w-auto rounded border border-stone-300 bg-white object-contain"
                              />
                            </div>
                          ) : (
                            <p className="mt-1 text-xs text-stone-500">No problem image attached.</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-stone-500">
                      Site status is Complete. No problem title or issue photo required.
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export function SitesClient({
  initialSites,
  users,
  companyName: initialCompanyName,
}: {
  initialSites: SiteRecord[];
  users: SiteUserOption[];
  companyName?: string;
}) {
  const [sites, setSites] = React.useState<SiteRecord[]>(initialSites);
  const [mounted, setMounted] = React.useState(false);
  const [companyName, setCompanyName] = React.useState(initialCompanyName || "IILMU Audit System");

  // Report preview state
  const [reportRecords, setReportRecords] = React.useState<SiteRecord[] | null>(null);
  const [reportTitle, setReportTitle] = React.useState<string>("");
  const [reportGeneratedAt, setReportGeneratedAt] = React.useState<string>("");
  const previewContainerRef = React.useRef<HTMLDivElement>(null);
  const [paperScale, setPaperScale] = React.useState<number>(0.85);

  // Add Site form state (supports multiple problems)
  const [siteName, setSiteName] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [picId, setPicId] = React.useState<string>(users[0] ? String(users[0].id) : "");
  const [status, setStatus] = React.useState<SiteStatus>("complete");
  const [draftProblems, setDraftProblems] = React.useState<DraftProblem[]>([createEmptyDraftProblem()]);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  // Inline status update state per row (supports multiple problems)
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editStatus, setEditStatus] = React.useState<SiteStatus>("complete");
  const [editProblems, setEditProblems] = React.useState<DraftProblem[]>([createEmptyDraftProblem()]);
  const [editError, setEditError] = React.useState<string | null>(null);
  const [savingRow, setSavingRow] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (initialCompanyName) {
      setCompanyName(initialCompanyName);
      return;
    }
    let active = true;
    void getCompanyNameAction().then((name) => {
      if (active && name) setCompanyName(name);
    });
    return () => {
      active = false;
    };
  }, [initialCompanyName]);

  React.useEffect(() => {
    if (!reportRecords) return;

    function updateScale() {
      const containerWidth = previewContainerRef.current?.clientWidth ?? SITE_PAPER_WIDTH;
      const availableWidth = Math.max(280, containerWidth - 32);
      const nextScale = Math.min(1, availableWidth / SITE_PAPER_WIDTH);
      setPaperScale(Number(nextScale.toFixed(3)));
    }

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [reportRecords]);

  function openReportPreview(records: SiteRecord[], title: string) {
    setReportRecords(records);
    setReportTitle(title);
    setReportGeneratedAt(new Date().toLocaleString());
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handlePrintReport() {
    window.print();
  }

  function updateDraftProblemFile(
    setter: React.Dispatch<React.SetStateAction<DraftProblem[]>>,
    localId: string,
    file: File | null,
  ) {
    setter((prev) =>
      prev.map((item) => {
        if (item.localId !== localId) return item;
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
        return {
          ...item,
          file,
          previewUrl: file ? URL.createObjectURL(file) : "",
        };
      }),
    );
  }

  function updateDraftProblemField(
    setter: React.Dispatch<React.SetStateAction<DraftProblem[]>>,
    localId: string,
    field: "problemTitle" | "reason",
    value: string,
  ) {
    setter((prev) => prev.map((item) => (item.localId === localId ? { ...item, [field]: value } : item)));
  }

  function addDraftProblem(setter: React.Dispatch<React.SetStateAction<DraftProblem[]>>) {
    setter((prev) => [...prev, createEmptyDraftProblem()]);
  }

  function removeDraftProblem(setter: React.Dispatch<React.SetStateAction<DraftProblem[]>>, localId: string) {
    setter((prev) => {
      const target = prev.find((i) => i.localId === localId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      const next = prev.filter((i) => i.localId !== localId);
      return next.length > 0 ? next : [createEmptyDraftProblem()];
    });
  }

  async function handleAddSite(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!siteName.trim()) {
      setFormError("Site name is required.");
      return;
    }

    if (status === "incomplete") {
      if (draftProblems.length === 0) {
        setFormError("Add at least one problem when status is Incomplete.");
        return;
      }
      for (let i = 0; i < draftProblems.length; i++) {
        const p = draftProblems[i];
        if (!p.problemTitle.trim()) {
          setFormError(`Problem #${i + 1}: Problem title is required.`);
          return;
        }
        if (!p.reason.trim()) {
          setFormError(`Problem #${i + 1}: Reason is required.`);
          return;
        }
        if (!p.file && !p.existingImageUrl) {
          setFormError(`Problem #${i + 1}: Problem image is required.`);
          return;
        }
      }
    }

    const formData = new FormData();
    formData.set("siteName", siteName);
    formData.set("address", address);
    if (picId) formData.set("defaultPicUserId", picId);
    formData.set("status", status);

    if (status === "incomplete") {
      formData.set(
        "problemsJson",
        JSON.stringify(
          draftProblems.map((p) => ({
            problemTitle: p.problemTitle.trim(),
            reason: p.reason.trim(),
            existingImageUrl: p.existingImageUrl,
          })),
        ),
      );
      draftProblems.forEach((p, idx) => {
        if (p.file) {
          formData.set(`problemImage_${idx}`, p.file);
        }
      });
    }

    setSubmitting(true);
    const res = await createSiteAction(formData);
    setSubmitting(false);

    if (!res.ok) {
      setFormError(res.error);
      toast.error(res.error);
      return;
    }

    setSites((prev) => [res.site, ...prev]);
    setSiteName("");
    setAddress("");
    setDraftProblems([createEmptyDraftProblem()]);
    setStatus("complete");
    toast.success(`Site "${res.site.siteName}" added.`);
  }

  function startEditStatus(site: SiteRecord) {
    setEditingId(site.id);
    setEditStatus(site.status);
    const existing = getSiteProblemsList(site);
    setEditProblems(existing.length > 0 ? existing.map((p) => createEmptyDraftProblem(p)) : [createEmptyDraftProblem()]);
    setEditError(null);
  }

  async function handleSaveRowStatus(siteId: string) {
    setEditError(null);

    if (editStatus === "incomplete") {
      if (editProblems.length === 0) {
        setEditError("Add at least one problem for Incomplete.");
        return;
      }
      for (let i = 0; i < editProblems.length; i++) {
        const p = editProblems[i];
        if (!p.problemTitle.trim()) {
          setEditError(`Problem #${i + 1}: Problem title is required.`);
          return;
        }
        if (!p.reason.trim()) {
          setEditError(`Problem #${i + 1}: Reason is required.`);
          return;
        }
        if (!p.file && !p.existingImageUrl) {
          setEditError(`Problem #${i + 1}: Problem image is required.`);
          return;
        }
      }
    }

    const formData = new FormData();
    formData.set("id", siteId);
    formData.set("status", editStatus);

    if (editStatus === "incomplete") {
      formData.set(
        "problemsJson",
        JSON.stringify(
          editProblems.map((p) => ({
            id: p.localId,
            problemTitle: p.problemTitle.trim(),
            reason: p.reason.trim(),
            existingImageUrl: p.existingImageUrl,
          })),
        ),
      );
      editProblems.forEach((p, idx) => {
        if (p.file) {
          formData.set(`problemImage_${idx}`, p.file);
        }
      });
    }

    setSavingRow(true);
    const res = await updateSiteStatusAction(formData);
    setSavingRow(false);

    if (!res.ok) {
      setEditError(res.error);
      toast.error(res.error);
      return;
    }

    setSites((prev) => prev.map((s) => (s.id === siteId ? res.site : s)));
    setEditingId(null);
    toast.success("Site status updated.");
  }

  return (
    <div className="flex flex-col gap-6">
      {mounted && reportRecords
        ? createPortal(
            <div data-print-root>
              <SiteAuditPaper
                records={reportRecords}
                reportTitle={reportTitle}
                generatedAt={reportGeneratedAt}
                companyName={companyName}
                forPrint
              />
            </div>,
            document.body,
          )
        : null}

      {reportRecords && (
        <div className="bg-card flex flex-col rounded-xl border">
          <div className="flex items-center justify-between px-4 py-4">
            <h2 className="text-lg font-medium">Site Report Preview</h2>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" onClick={handlePrintReport}>
                <Printer data-icon="inline-start" />
                Print PDF
              </Button>
              <Button type="button" variant="ghost" size="icon" onClick={() => setReportRecords(null)}>
                <X className="size-4" />
              </Button>
            </div>
          </div>

          <div
            ref={previewContainerRef}
            className="flex justify-center overflow-x-auto rounded-b-xl bg-stone-200 p-4 dark:bg-stone-800"
          >
            <div
              style={{
                width: `${SITE_PAPER_WIDTH * paperScale}px`,
              }}
              className="relative"
            >
              <div
                style={{
                  transform: `scale(${paperScale})`,
                  transformOrigin: "top left",
                }}
              >
                <SiteAuditPaper
                  records={reportRecords}
                  reportTitle={reportTitle}
                  generatedAt={reportGeneratedAt}
                  companyName={companyName}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[400px_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Add Site</CardTitle>
            <CardDescription>
              Incomplete sites can include one or more problems, each with a title, reason, and image.
            </CardDescription>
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
                      setDraftProblems([createEmptyDraftProblem()]);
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
                <div className="flex flex-col gap-3 rounded-lg border p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Problems ({draftProblems.length})</span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addDraftProblem(setDraftProblems)}
                    >
                      <Plus className="mr-1 size-3.5" />
                      Add Problem
                    </Button>
                  </div>

                  {draftProblems.map((prob, idx) => (
                    <div key={prob.localId} className="bg-muted/30 flex flex-col gap-2.5 rounded-md border p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold">Problem #{idx + 1}</span>
                        {draftProblems.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-destructive h-7 px-2"
                            onClick={() => removeDraftProblem(setDraftProblems, prob.localId)}
                          >
                            <Trash2 className="mr-1 size-3.5" />
                            Remove
                          </Button>
                        )}
                      </div>

                      <Input
                        placeholder="Problem title (e.g. No 3-Phase Power)"
                        value={prob.problemTitle}
                        onChange={(e) =>
                          updateDraftProblemField(setDraftProblems, prob.localId, "problemTitle", e.target.value)
                        }
                      />

                      <Input
                        placeholder="Reason why incomplete..."
                        value={prob.reason}
                        onChange={(e) =>
                          updateDraftProblemField(setDraftProblems, prob.localId, "reason", e.target.value)
                        }
                      />

                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          updateDraftProblemFile(setDraftProblems, prob.localId, e.target.files?.[0] ?? null)
                        }
                      />

                      {prob.previewUrl && (
                        <img
                          src={prob.previewUrl}
                          alt={`Problem ${idx + 1} preview`}
                          className="max-h-32 w-auto rounded border object-contain"
                        />
                      )}
                    </div>
                  ))}
                </div>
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
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Sites ({sites.length})</CardTitle>
              <CardDescription>View site readiness status, multiple problems, and PDF reports.</CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => openReportPreview(sites, "All Sites Audit Report")}
            >
              <FileText className="mr-1.5 size-4" />
              View All PDF
            </Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Site</TableHead>
                  <TableHead>PIC</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Problems &amp; Images</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sites.map((site) => {
                  const isEditing = editingId === site.id;
                  const problems = getSiteProblemsList(site);

                  return (
                    <TableRow key={site.id}>
                      <TableCell>
                        <div className="font-medium">{site.siteName}</div>
                        {site.address && <div className="text-muted-foreground text-xs">{site.address}</div>}
                      </TableCell>
                      <TableCell className="text-sm">{site.picName}</TableCell>
                      <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                        {formatLastUpdated(site.updatedAt)}
                      </TableCell>
                      <TableCell>
                        {isEditing ? (
                          <Select
                            value={editStatus}
                            onValueChange={(val) => {
                              const next = val as SiteStatus;
                              setEditStatus(next);
                              if (next === "complete") {
                                setEditProblems([createEmptyDraftProblem()]);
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
                            Incomplete ({problems.length || 1})
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="max-w-sm text-sm">
                        {isEditing ? (
                          <div className="flex flex-col gap-2.5">
                            {editStatus === "incomplete" ? (
                              <>
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-semibold">Problems ({editProblems.length})</span>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-7 px-2 text-xs"
                                    onClick={() => addDraftProblem(setEditProblems)}
                                  >
                                    <Plus className="mr-1 size-3" />
                                    Add Problem
                                  </Button>
                                </div>
                                {editProblems.map((prob, idx) => (
                                  <div key={prob.localId} className="flex flex-col gap-1.5 rounded border p-2">
                                    <div className="flex items-center justify-between">
                                      <span className="text-xs font-medium">#{idx + 1}</span>
                                      {editProblems.length > 1 && (
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="sm"
                                          className="text-destructive h-6 px-1.5 text-xs"
                                          onClick={() => removeDraftProblem(setEditProblems, prob.localId)}
                                        >
                                          Remove
                                        </Button>
                                      )}
                                    </div>
                                    <Input
                                      placeholder="Problem title..."
                                      value={prob.problemTitle}
                                      onChange={(e) =>
                                        updateDraftProblemField(
                                          setEditProblems,
                                          prob.localId,
                                          "problemTitle",
                                          e.target.value,
                                        )
                                      }
                                    />
                                    <Input
                                      placeholder="Required reason..."
                                      value={prob.reason}
                                      onChange={(e) =>
                                        updateDraftProblemField(setEditProblems, prob.localId, "reason", e.target.value)
                                      }
                                    />
                                    <Input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) =>
                                        updateDraftProblemFile(setEditProblems, prob.localId, e.target.files?.[0] ?? null)
                                      }
                                    />
                                    {(prob.previewUrl || prob.existingImageUrl) && (
                                      <img
                                        src={prob.previewUrl || prob.existingImageUrl}
                                        alt={`Problem ${idx + 1}`}
                                        className="max-h-20 w-auto rounded border object-contain"
                                      />
                                    )}
                                  </div>
                                ))}
                              </>
                            ) : (
                              <span className="text-muted-foreground text-xs">
                                Marking Complete will clear incomplete problems.
                              </span>
                            )}
                            {editError && <FieldError>{editError}</FieldError>}
                          </div>
                        ) : site.status === "incomplete" ? (
                          <div className="flex flex-col gap-2">
                            {problems.map((prob, idx) => (
                              <div
                                key={prob.id ?? `${site.id}-row-p-${idx}`}
                                className="rounded border p-2 text-xs"
                              >
                                <div className="text-destructive font-semibold">
                                  #{idx + 1}: {prob.problemTitle || "Untitled Problem"}
                                </div>
                                <div className="mt-0.5">{prob.reason || "—"}</div>
                                {prob.imageUrl && (
                                  <img
                                    src={prob.imageUrl}
                                    alt={prob.problemTitle || site.siteName}
                                    className="mt-1.5 max-h-20 w-auto rounded border object-contain"
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right align-top">
                        {isEditing ? (
                          <div className="flex justify-end gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              disabled={savingRow}
                              onClick={() => void handleSaveRowStatus(site.id)}
                            >
                              Save
                            </Button>
                            <Button type="button" variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => openReportPreview([site], `Site Report — ${site.siteName}`)}
                            >
                              <FileText className="mr-1 size-3.5" />
                              PDF
                            </Button>
                            <Button type="button" variant="outline" size="sm" onClick={() => startEditStatus(site)}>
                              Update Status
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {sites.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-muted-foreground py-8 text-center">
                      No sites in database yet. Add one on the left.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}